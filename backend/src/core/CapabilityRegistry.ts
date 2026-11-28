import { EndpointFeature, ProviderId } from '../types/railway';
import { EndpointCapabilityConfig } from '../types/provider';

export class CapabilityRegistry {
  private static capabilities: Map<string, EndpointCapabilityConfig> = new Map();

  static initializeDefaults() {
    // Key format: `${providerId}:${endpoint}`
    const defaults: { providerId: ProviderId; endpoint: EndpointFeature; config: Partial<EndpointCapabilityConfig> }[] = [
      // API.SH Capabilities
      { providerId: 'APISH', endpoint: 'STATION_SEARCH', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'APISH', endpoint: 'TRAIN_SEARCH', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'APISH', endpoint: 'TRAIN_TIMETABLE', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'APISH', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 4, creditCost: 2 } },
      { providerId: 'APISH', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 3, creditCost: 2 } },

      // RailKit Capabilities (Restricted plan awareness)
      { providerId: 'RAILKIT', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 3, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'COACH_COMPOSITION', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'TRAIN_HISTORY', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },

      // RailRadar Capabilities (Sandbox awareness)
      { providerId: 'RAILRADAR', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILRADAR', endpoint: 'COACH_COMPOSITION', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILRADAR', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 3, creditCost: 1 } },
      { providerId: 'RAILRADAR', endpoint: 'TRAIN_HISTORY', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },

      // RailEngine Capabilities
      { providerId: 'RAILENGINE', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'STATION_SEARCH', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },

      // Qrail Capabilities
      { providerId: 'QRAIL', endpoint: 'TRAIN_SEARCH', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'QRAIL', endpoint: 'TRAIN_TIMETABLE', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'QRAIL', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },

      // IRCTC.dev Capabilities
      { providerId: 'IRCTCDEV', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'IRCTCDEV', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
    ];

    defaults.forEach(({ providerId, endpoint, config }) => {
      const fullConfig: EndpointCapabilityConfig = {
        endpoint,
        isSupported: config.isSupported ?? true,
        isEnabled: config.isEnabled ?? true,
        isCommercialApproved: config.isCommercialApproved ?? true,
        isProductionAccess: config.isProductionAccess ?? true,
        requiredSubscription: config.requiredSubscription ?? 'FREE',
        creditCost: config.creditCost ?? 1,
        rateLimitPerMin: config.rateLimitPerMin ?? 60,
        priority: config.priority ?? 5,
      };
      this.capabilities.set(`${providerId}:${endpoint}`, fullConfig);
    });
  }

  static isCapable(providerId: ProviderId, endpoint: EndpointFeature): boolean {
    const key = `${providerId}:${endpoint}`;
    const cap = this.capabilities.get(key);
    if (!cap) return false;
    return cap.isSupported && cap.isEnabled && cap.isCommercialApproved && cap.isProductionAccess;
  }

  static getCapability(providerId: ProviderId, endpoint: EndpointFeature): EndpointCapabilityConfig | undefined {
    return this.capabilities.get(`${providerId}:${endpoint}`);
  }

  static getAllForProvider(providerId: ProviderId): EndpointCapabilityConfig[] {
    const list: EndpointCapabilityConfig[] = [];
    this.capabilities.forEach((val, key) => {
      if (key.startsWith(`${providerId}:`)) {
        list.push(val);
      }
    });
    return list;
  }

  static updateCapability(providerId: ProviderId, endpoint: EndpointFeature, updates: Partial<EndpointCapabilityConfig>) {
    const key = `${providerId}:${endpoint}`;
    const existing = this.capabilities.get(key);
    if (existing) {
      this.capabilities.set(key, { ...existing, ...updates });
    } else {
      const newCap: EndpointCapabilityConfig = {
        endpoint,
        isSupported: updates.isSupported ?? true,
        isEnabled: updates.isEnabled ?? true,
        isCommercialApproved: updates.isCommercialApproved ?? true,
        isProductionAccess: updates.isProductionAccess ?? true,
        requiredSubscription: updates.requiredSubscription ?? 'FREE',
        creditCost: updates.creditCost ?? 1,
        rateLimitPerMin: updates.rateLimitPerMin ?? 60,
        priority: updates.priority ?? 5,
      };
      this.capabilities.set(key, newCap);
    }
  }

  static getCapabilitiesMap() {
    return Object.fromEntries(this.capabilities);
  }
}

CapabilityRegistry.initializeDefaults();

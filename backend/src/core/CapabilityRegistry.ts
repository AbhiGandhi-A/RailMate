import { EndpointFeature, ProviderId } from '../types/railway';
import { EndpointCapabilityConfig } from '../types/provider';

export class CapabilityRegistry {
  private static capabilities: Map<string, EndpointCapabilityConfig> = new Map();

  static initializeDefaults() {
    // Key format: `${providerId}:${endpoint}`
    const defaults: { providerId: ProviderId; endpoint: EndpointFeature; config: Partial<EndpointCapabilityConfig> }[] = [
      // RailEngine Capabilities (Worker Endpoint: https://railway-engine.apkscope.workers.dev)
      { providerId: 'RAILENGINE', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'TRAIN_TIMETABLE', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'TRAIN_ROUTE', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'TRAIN_SEARCH', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'STATION_SEARCH', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'COACH_COMPOSITION', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILENGINE', endpoint: 'PLATFORM_INFO', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },

      // RailKit Capabilities (Endpoint: https://api.railkit.in/api/v1)
      { providerId: 'RAILKIT', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'TRAIN_HISTORY', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'TRAIN_DELAY', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'TRAINS_BETWEEN_STATIONS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'TRAIN_TIMETABLE', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'STATION_SEARCH', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILKIT', endpoint: 'TRAIN_SEARCH', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },

      // RailRadar Capabilities (Endpoint: https://api.railradar.in/v1)
      { providerId: 'RAILRADAR', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },
      { providerId: 'RAILRADAR', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'RAILRADAR', endpoint: 'COACH_COMPOSITION', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },

      // Qrail Capabilities (Endpoint: https://api.qrail.in/api)
      { providerId: 'QRAIL', endpoint: 'TRAIN_SEARCH', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'QRAIL', endpoint: 'TRAINS_BETWEEN_STATIONS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'QRAIL', endpoint: 'TRAIN_TIMETABLE', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'QRAIL', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 2, creditCost: 1 } },

      // IRCTC.dev Capabilities (Endpoint: https://irctc.dev/api/v1)
      { providerId: 'IRCTCDEV', endpoint: 'TRAIN_SEARCH', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'IRCTCDEV', endpoint: 'TRAINS_BETWEEN_STATIONS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'IRCTCDEV', endpoint: 'TRAIN_TIMETABLE', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'IRCTCDEV', endpoint: 'LIVE_TRAIN_STATUS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'IRCTCDEV', endpoint: 'STATION_LIVE_BOARD', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
      { providerId: 'IRCTCDEV', endpoint: 'PNR_STATUS', config: { isSupported: true, isEnabled: true, priority: 1, creditCost: 1 } },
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

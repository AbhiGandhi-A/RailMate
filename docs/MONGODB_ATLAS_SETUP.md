# MongoDB Atlas Setup Guide for RailMate

This guide provides step-by-step instructions to configure **MongoDB Atlas** as the primary database for the RailMate backend system.

---

## 1. Create MongoDB Atlas Account & Project

1. Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign up or log in.
2. Click **New Project** and name it `RailMate`.

---

## 2. Deploy a Cluster

1. Click **Create Cluster**.
2. Select **M0 Free Cluster** (Shared Tier) or an **M10 Dedicated Cluster** for production.
3. Choose a provider (e.g., AWS or GCP) and region (e.g., `ap-south-1` Mumbai or `us-west-2` Oregon).
4. Click **Create Deployment**.

---

## 3. Create Database Credentials

1. Navigate to **Security -> Database Access**.
2. Click **Add New Database User**.
3. Set Authentication Method to **Password**.
4. Set Username: `railmate_user`.
5. Click **Autogenerate Very Secure Password** or set a strong custom password. Copy the password securely.
6. Under **Database User Privileges**, select **Read and write to any database**.
7. Click **Add User**.

---

## 4. Configure Network Access

1. Navigate to **Security -> Network Access**.
2. Click **Add IP Address**.
3. For Render deployment:
   - Add `0.0.0.0/0` (Allow Access from Anywhere) with strong password protection, OR configure Render's outbound static IPs if using a paid Render plan.
4. Click **Confirm**.

---

## 5. Obtain Connection String

1. Navigate to **Database -> Clusters**.
2. Click **Connect** on your cluster.
3. Choose **Drivers** (Node.js).
4. Copy the connection string format:
   ```
   mongodb+srv://railmate_user:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&wMode=majority
   ```
5. Replace `<password>` with your database user password and specify `railmate` as the database name.

---

## 6. Configure Render Environment Variables

In your Render Dashboard (`railmate-backend` Web Service):
- `MONGODB_URI`: `mongodb+srv://railmate_user:YOUR_SECURE_PASSWORD@cluster0.abcde.mongodb.net/?retryWrites=true&wMode=majority`
- `MONGODB_DATABASE`: `railmate`

---

## 7. Security Best Practices

- **Never** expose `MONGODB_URI` in Android application code or frontend client builds.
- **Never** commit database connection strings to GitHub.
- Use TLS/SSL (default in `mongodb+srv://`).
- Use separate Atlas database instances for `railmate_dev` and `railmate_prod`.

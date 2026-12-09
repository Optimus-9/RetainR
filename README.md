# RetainR

**A multi-user, full-stack password manager built with the MERN stack.**

RetainR lets users create accounts and manage their own password vaults through a React interface. It combines JWT-based authentication, user-scoped MongoDB queries, and AES-256-GCM encryption of saved passwords, with a backend structured for deployment on Vercel.

The initial UI and single-user CRUD concept were inspired by **CodeWithHarry's PassOP tutorial**. RetainR extends that foundation with a redesigned backend, multi-user authentication, security controls, and serverless deployment configuration.

<!-- Add your live Vercel URL here once deployment is verified. -->

## Features

- Account creation, login, logout, and persistent JWT-based sessions.
- Separate password vaults for authenticated users.
- Save, view, edit, and delete website credentials.
- Show or hide stored passwords in the interface.
- AES-256-GCM encryption of newly saved or updated vault passwords.
- Responsive React interface styled with Tailwind CSS.
- MongoDB Atlas integration and Vercel-ready API structure.

## Engineering and Security Improvements

| Area | Implementation |
| --- | --- |
| Authentication | Custom signup and login APIs, bcryptjs password hashing, and HS256-signed JWTs with a seven-day expiry. |
| Data isolation | Vault queries use ownership derived from a verified JWT, rather than trusting a username supplied by the client. This mitigates insecure direct object reference (IDOR) vulnerabilities. |
| Encryption at rest | Node.js `crypto` encrypts saved password values using AES-256-GCM, fresh 12-byte random IVs, and authentication tags. |
| Input validation | Strict string checks and explicit field selection mitigate NoSQL operator injection. Usernames are trimmed and normalized to lowercase. |
| URL safety | Saved links are restricted to HTTP and HTTPS, mitigating script execution through malicious URL schemes. |
| Reliable updates | MongoDB atomic upserts replace delete-then-insert edits. Client-side request locking helps prevent duplicate submissions. |
| Serverless backend | Separate Express handlers under `/api`, cached MongoDB connections, Vercel configuration, and a local development server. |

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Authentication | bcryptjs, jsonwebtoken (JWT) |
| Encryption | Node.js crypto, AES-256-GCM |
| Hosting target | Vercel Functions and Vercel frontend hosting |
| Version control | Git, GitHub |

## Architecture

```text
React + Vite frontend
        |
        | Same-origin REST requests / Bearer JWT
        v
Express API handlers (/api)
        |
        | Authentication, ownership checks, encryption
        v
MongoDB Atlas (passOP)
        |-- accounts
        |-- passwords
```

The `accounts` collection stores bcrypt-hashed account passwords. The `passwords` collection stores vault entries scoped to their owner, with newly written password values encrypted before storage.

## API Endpoints

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| POST | `/api/signup` | Create an account | Not required |
| POST | `/api/login` | Log in and receive a JWT | Not required |
| GET | `/api/passwords` | Fetch the user's vault entries | Bearer JWT |
| POST | `/api/passwords` | Create or update a vault entry | Bearer JWT |
| DELETE | `/api/passwords` | Delete a vault entry | Bearer JWT |

## Getting Started

### 1. Install dependencies

Clone the repository, open its root directory, and run:

```bash
npm install
```

### 2. Configure environment variables

Create a local `.env` file in the project root (or use the existing `api/.env` location):

```dotenv
MONGO_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/
JWT_SECRET=<your-jwt-secret>
VAULT_SECRET=<your-vault-encryption-secret>
```

For a new vault, generate separate strong random secrets using the following command twice:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keep secrets out of Git and never prefix them with `VITE_`. If an existing vault used `JWT_SECRET` as its encryption key, preserve that effective key until the data has been safely migrated.

### 3. Start the application

Start the local Express API in one terminal:

```bash
node dev-server.cjs
```

Start the React development server in another terminal:

```bash
npm run dev
```

The backend listens on port `3000`. If not already configured, set up a Vite development proxy for `/api` to `http://localhost:3000`. Open the local URL printed by Vite.

### 4. Build for production

```bash
npm run build
```

Vite generates the optimized frontend in `dist/`.

## Deployment

RetainR is configured to use a single Vercel project for the frontend and serverless API handlers, with MongoDB Atlas as the external database.

1. Import the GitHub repository into Vercel.
2. Select Vite, with `npm run build` as the build command and `dist` as the output directory.
3. Add `MONGO_URI`, `JWT_SECRET`, and `VAULT_SECRET` as server-side environment variables.
4. Configure MongoDB Atlas network access and database permissions for the deployment.
5. Deploy and test signup, login, vault operations, and cross-user isolation using dummy credentials.

## Security Scope and Limitations

RetainR is an educational and portfolio project, not an independently audited password manager. The current design uses server-side encryption rather than zero-knowledge encryption; the backend can decrypt vault passwords. JWTs are stored in browser local storage, and legacy plaintext records remain readable for compatibility. Site URLs and usernames are not encrypted by the current vault implementation.

Future improvements include migrating legacy records, stricter session handling, authentication rate limiting, restricted CORS, sensitive-response cache controls, client-side encryption, and automated security testing. Use dummy credentials until these safeguards are implemented and reviewed.

## Acknowledgements

- **CodeWithHarry — PassOP tutorial:** inspiration for the original React UI and single-user CRUD workflow.
- **RetainR extensions:** custom authentication, JWT-derived ownership filtering, vault encryption, input validation, atomic updates, and serverless architecture.

Built as a hands-on exploration of full-stack development, application security, and cloud deployment.

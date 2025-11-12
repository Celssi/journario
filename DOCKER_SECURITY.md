# Docker Security Notes

## Environment Variables in Docker

### Why Build Arguments Are Used

This Next.js application uses Docker build arguments for environment variables. While this may seem like a security concern, it's necessary for the following reasons:

1. **Next.js Public Variables (`NEXT_PUBLIC_*`)**: These are intentionally public and embedded in the client-side JavaScript bundle. They must be available at build time.

2. **Server-Side Variables**: Next.js with standalone output requires server-side environment variables at build time for Server Components and API routes.

### Security Measures

1. **Google Cloud Run**: When deploying to Cloud Run, secrets are injected at runtime via Secret Manager, not baked into the image.

2. **Image Registry**: Ensure your Docker images are stored in a private registry (e.g., Google Container Registry) with proper access controls.

3. **Runtime Secrets**: For local development or other deployment platforms, pass secrets at runtime:
   ```bash
   docker run -e STRIPE_SECRET_KEY=$STRIPE_SECRET_KEY ...
   ```

4. **Rotation**: Regularly rotate all API keys and secrets, especially if an image is accidentally exposed.

### Best Practices

- Never commit `.env` files to version control
- Use Google Cloud Secret Manager or similar for production deployments
- Regularly audit who has access to your container registry
- Use minimal base images (Alpine) to reduce attack surface
- Run containers as non-root users (already implemented)

### Deployment

For Cloud Run deployment, secrets are managed through:
- Google Cloud Secret Manager
- Cloud Build substitutions
- Environment variables injected at container startup

This ensures secrets are never permanently stored in the container image layers.

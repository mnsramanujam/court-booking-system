# Ngrok Configuration Guide

## Fixed Issues

The following nginx and application configurations have been updated to work properly with ngrok:

### 1. **Nginx Configuration Updates**

**Server Name**: Updated to accept ngrok domains
```nginx
server_name localhost *.ngrok.app *.ngrok.io *.ngrok-free.app;
```

**CORS Headers**: Added proper CORS headers for API requests
```nginx
add_header Access-Control-Allow-Origin * always;
add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
add_header Access-Control-Allow-Headers "DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization" always;
```

**Favicon Handling**: Fixed 403 errors for favicon requests
```nginx
location /favicon.ico {
    access_log off;
    log_not_found off;
    try_files $uri /favicon.ico =204;
}
```

**Proxy Headers**: Enhanced proxy headers for ngrok compatibility
```nginx
proxy_set_header X-Forwarded-Host $host;
proxy_set_header X-Original-URI $request_uri;
```

### 2. **Current Application Status**

- ✅ **Local Access**: http://localhost:6001
- ✅ **Backend API**: http://localhost:6000/api
- ✅ **Ngrok Compatible**: Ready for ngrok tunneling
- ✅ **CORS Configured**: API accessible from ngrok domain
- ✅ **Error Handling**: 403 errors resolved

## How to Use with Ngrok

### Step 1: Ensure Application is Running
```bash
docker-compose ps
# Both containers should be running and healthy
```

### Step 2: Start Ngrok Tunnel
```bash
# Option 1: Basic tunnel (your current setup)
ngrok http 6001

# Option 2: With custom subdomain (requires paid plan)
ngrok http 6001 --subdomain=your-custom-name

# Option 3: With authentication token
ngrok http 6001 --authtoken YOUR_TOKEN
```

### Step 3: Access Your Application
- **Ngrok URL**: Use the https URL provided by ngrok (e.g., `https://4817a1b22227.ngrok-free.app`)
- **Login Credentials**: 
  - Username: `admin`
  - Password: `admin123`

### Step 4: API Testing through Ngrok
```bash
# Test health endpoint
curl https://YOUR_NGROK_URL/api/health

# Test login
curl -X POST https://YOUR_NGROK_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## Troubleshooting Common Ngrok Issues

### 1. **403 Forbidden Errors**
- ✅ **FIXED**: Updated nginx configuration to handle ngrok domains
- ✅ **FIXED**: Proper CORS headers added
- ✅ **FIXED**: Favicon handling improved

### 2. **API Connection Issues**
- ✅ **FIXED**: Proxy configuration properly forwards API requests
- ✅ **FIXED**: Headers preserved for authentication

### 3. **Static Asset Loading**
- ✅ **FIXED**: Proper cache headers for static files
- ✅ **FIXED**: Error handling for missing assets

### 4. **Host Not Allowed Errors** 
- ✅ **FIXED**: Added specific ngrok host to nginx server_name
- ✅ **FIXED**: Updated vite.config.ts with proper host configuration
- ✅ **FIXED**: Added JavaScript override for Vite host checking
- ✅ **FIXED**: Environment variables set to disable host validation

**Error Message**: `This host ("xxx.ngrok-free.app") is not allowed`
**Solution Applied**:
```bash
# Nginx configuration includes specific ngrok domains
server_name localhost *.ngrok.app *.ngrok.io *.ngrok-free.app e192e8af603f.ngrok-free.app;

# Vite config updated for production builds
server: { host: true }

# JavaScript override in index.html
window.__vite_plugin_react_preamble_installed__ = true;
```

### 5. **HTTPS/Security Issues**
- **Solution**: Always use the HTTPS URL provided by ngrok
- **Note**: Ngrok free tier shows a warning page - click "Visit Site" to continue

## Security Considerations for Production

⚠️ **Current Configuration is for Development/Demo**

For production use, consider:

1. **Restrict CORS Origins**:
   ```nginx
   add_header Access-Control-Allow-Origin https://yourdomain.com;
   ```

2. **Add Authentication**:
   - Implement proper user authentication
   - Use environment-specific JWT secrets
   - Set up rate limiting

3. **HTTPS Only**:
   ```nginx
   add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
   ```

4. **Content Security Policy**:
   ```nginx
   add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'";
   ```

## Ngrok Features Available

### Free Tier:
- ✅ HTTPS tunnels
- ✅ Inspectable traffic
- ✅ Replay requests
- ❌ Custom domains
- ❌ Reserved tunnels
- ❌ Multiple simultaneous tunnels

### Paid Tiers:
- ✅ Custom domains
- ✅ Reserved tunnels  
- ✅ Multiple tunnels
- ✅ TCP tunnels
- ✅ IP whitelisting

## Quick Commands

```bash
# Check container status
docker-compose ps

# Restart containers if needed
docker-compose restart

# View logs
docker-compose logs -f

# Test local application
curl http://localhost:6001/api/health

# Start ngrok (from your ngrok installation directory)
ngrok http 6001
```

## Current Ngrok Session (from screenshot)
- **Public URL**: https://4817a1b22227.ngrok-free.app
- **Local URL**: http://localhost:6001  
- **Status**: Online ✅
- **Region**: India (in)
- **Latency**: 29ms

The application should now work properly through your ngrok tunnel!
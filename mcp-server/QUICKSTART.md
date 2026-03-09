# Quick Start Guide - UPS Tools MCP Server

This guide will help you quickly set up and import the UPS Tools MCP Server into watsonx orchestrate.

## Step 1: Create the Archive

Run the archive creation script:

```bash
cd scenarios/ups/mcp-server
./create-archive.sh
```

This will:
- Install all dependencies
- Set proper permissions
- Create `ups-tools-mcp-server.tar.gz`

## Step 2: Import into watsonx orchestrate

### Method 1: Using the Archive (Recommended)

1. **Upload the Archive**
   - Navigate to watsonx orchestrate
   - Go to Settings → MCP Servers
   - Click "Import Local MCP Server"
   - Upload `ups-tools-mcp-server.tar.gz`

2. **Configure the Server**
   - **Name**: UPS Tools Server
   - **Command**: `node`
   - **Arguments**: `ups-tools-server.js`
   - **Working Directory**: (auto-detected from archive)

3. **Verify**
   - Check that the server appears in your MCP servers list
   - Verify all 9 tools are available

### Method 2: Manual Setup

If you prefer to set up manually:

1. **Copy the files** to your watsonx orchestrate MCP servers directory:
   ```bash
   cp -r scenarios/ups/mcp-server /path/to/orchestrate/mcp-servers/ups-tools
   ```

2. **Install dependencies**:
   ```bash
   cd /path/to/orchestrate/mcp-servers/ups-tools
   npm install
   ```

3. **Configure in watsonx orchestrate**:
   - Add new MCP server
   - Point to the `ups-tools-server.js` file
   - Set command: `node ups-tools-server.js`

## Step 3: Test the Tools

Try these example tool calls:

### Track a Package
```json
{
  "tool": "track_package",
  "arguments": {
    "tracking_number": "1Z999AA10123456784"
  }
}
```

### Get Proof of Delivery
```json
{
  "tool": "get_proof_of_delivery",
  "arguments": {
    "tracking_number": "1Z999AA10123456784"
  }
}
```

### Initiate Package Hold
```json
{
  "tool": "initiate_package_hold",
  "arguments": {
    "tracking_number": "1Z999AA10123456784",
    "hold_type": "customer_center",
    "customer_phone": "555-0123"
  }
}
```

## Available Tools

All 9 tools from the `ups_live_agent_guided_v2` agent are available:

1. ✅ track_package
2. ✅ get_proof_of_delivery
3. ✅ check_delivery_restrictions
4. ✅ initiate_package_hold
5. ✅ request_priority_delivery
6. ✅ authorize_neighbor_delivery
7. ✅ setup_mychoice_release
8. ✅ update_delivery_address
9. ✅ check_fraud_hold_status

## Troubleshooting

### Archive creation fails
```bash
# Ensure you have Node.js 18+
node --version

# Make sure script is executable
chmod +x create-archive.sh
```

### Server won't start in watsonx orchestrate
- Check that Node.js is available in the orchestrate environment
- Verify the working directory path is correct
- Check server logs for specific errors

### Tools not appearing
- Restart the MCP server in watsonx orchestrate
- Verify the server status shows "Running"
- Check that all dependencies were installed

## Next Steps

- Review the full [README.md](README.md) for detailed tool documentation
- Integrate the tools into your watsonx orchestrate workflows
- Customize tool responses as needed for your use case

## Support

For detailed documentation, see [README.md](README.md)
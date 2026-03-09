# UPS Tools MCP Server

A Model Context Protocol (MCP) server that provides UPS package management tools for watsonx orchestrate. This server implements all the tools defined in the `ups_live_agent_guided_v2` agent configuration.

## Features

This MCP server provides the following tools:

1. **track_package** - Track a UPS package by tracking number and retrieve its current status, location, and delivery information
2. **get_proof_of_delivery** - Retrieve proof of delivery information for a delivered package
3. **check_delivery_restrictions** - Check if a package has any delivery restrictions
4. **initiate_package_hold** - Initiate a hold on a package per UPS Hold Guidelines SOP
5. **request_priority_delivery** - Request Priority Customer Assistance (PCA) for same-day or urgent delivery
6. **authorize_neighbor_delivery** - Authorize delivery to a neighbor's address
7. **setup_mychoice_release** - Set up UPS My Choice authorized release options
8. **update_delivery_address** - Update the delivery address for a package in transit
9. **check_fraud_hold_status** - Check if a package has a fraud or security hold

## Prerequisites

- Node.js 18.0.0 or higher
- npm (Node Package Manager)

## Installation

### Option 1: Install from Archive (Recommended for watsonx orchestrate)

1. Extract the archive to your desired location:
   ```bash
   tar -xzf ups-tools-mcp-server.tar.gz
   cd ups-tools-mcp-server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Make the server executable:
   ```bash
   chmod +x ups-tools-server.js
   ```

### Option 2: Install from Source

1. Navigate to the server directory:
   ```bash
   cd scenarios/ups/mcp-server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Make the server executable:
   ```bash
   chmod +x ups-tools-server.js
   ```

## Usage

### Running the Server Standalone

To test the server locally:

```bash
npm start
```

Or run directly:

```bash
node ups-tools-server.js
```

### Importing into watsonx orchestrate

1. **Create the Archive** (if not already done):
   ```bash
   ./create-archive.sh
   ```
   This creates `ups-tools-mcp-server.tar.gz`

2. **Import into watsonx orchestrate**:
   - Navigate to your watsonx orchestrate instance
   - Go to MCP Server settings
   - Select "Import Local MCP Server"
   - Upload the `ups-tools-mcp-server.tar.gz` file
   - Configure the server with the following settings:
     - **Name**: UPS Tools Server
     - **Command**: `node`
     - **Arguments**: `ups-tools-server.js`
     - **Working Directory**: (path where archive was extracted)

3. **Verify Installation**:
   - The server should appear in your list of available MCP servers
   - All 9 tools should be listed and available for use

## Tool Documentation

### track_package

Track a UPS package by tracking number.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number (e.g., '1Z999AA10123456784')

**Returns:** Package status including current location, delivery information, and tracking updates.

**Demo Behavior:** The last character of the tracking number determines the status:
- Ends with 'd': Delivered
- Ends with 't': In Transit
- Ends with 'o': Out for Delivery
- Ends with 'n': Not Found
- Other: Delivered (default)

### get_proof_of_delivery

Retrieve proof of delivery information for a delivered package.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number

**Returns:** Delivery details including location, recipient, signature status, and search guidance.

### check_delivery_restrictions

Check if a package has any delivery restrictions.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number

**Returns:** Information about signature requirements, age verification, and special handling.

### initiate_package_hold

Initiate a hold on a package per UPS Hold Guidelines SOP.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number
- `hold_type` (string, required): Type of hold - "customer_center", "future_delivery", or "security_hold"
- `hold_location` (string, optional): Preferred UPS Customer Center location
- `customer_phone` (string, optional): Customer phone number for notifications

**Returns:** Hold confirmation with pickup instructions and authorization code.

### request_priority_delivery

Request Priority Customer Assistance (PCA) for urgent delivery.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number
- `urgency_reason` (string, required): Reason for priority delivery
- `customer_available_until` (string, optional): Time customer is available

**Returns:** PCA approval status with priority level and estimated delivery time.

### authorize_neighbor_delivery

Authorize delivery to a neighbor's address.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number
- `neighbor_address` (string, required): Complete neighbor address
- `neighbor_name` (string, optional): Name of the neighbor
- `customer_phone` (string, optional): Customer phone number

**Returns:** Authorization details with delivery instructions and liability information.

### setup_mychoice_release

Set up UPS My Choice authorized release options.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number
- `release_option` (string, required): Release option - "front_door", "back_door", "side_door", "garage", "porch", "mailroom", or "neighbor"
- `specific_location` (string, optional): Specific location details
- `waive_signature` (boolean, optional): Whether to waive signature requirement
- `special_instructions` (string, optional): Additional delivery instructions

**Returns:** Release setup confirmation with authorization code and delivery instructions.

### update_delivery_address

Update the delivery address for a package in transit.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number
- `new_street_address` (string, required): New street address
- `new_city` (string, required): New city
- `new_state` (string, required): New state (2-letter code)
- `new_zip_code` (string, required): New ZIP code
- `reason_for_change` (string, optional): Reason for address change
- `customer_phone` (string, optional): Customer phone number

**Returns:** Address update confirmation with new delivery estimate.

### check_fraud_hold_status

Check if a package has a fraud or security hold.

**Parameters:**
- `tracking_number` (string, required): The UPS tracking number

**Returns:** Fraud hold status with verification requirements and release process.

## Configuration

The server runs on stdio transport by default, which is the standard for MCP servers. No additional configuration is required for basic operation.

## Troubleshooting

### Server won't start
- Ensure Node.js 18+ is installed: `node --version`
- Verify dependencies are installed: `npm install`
- Check file permissions: `chmod +x ups-tools-server.js`

### Tools not appearing in watsonx orchestrate
- Verify the server is running: Check MCP server status in watsonx orchestrate
- Check server logs for errors
- Ensure the archive was extracted correctly

### Tool execution errors
- Verify all required parameters are provided
- Check parameter types match the schema
- Review server logs for detailed error messages

## Development

### Project Structure

```
scenarios/ups/mcp-server/
├── ups-tools-server.js    # Main MCP server implementation
├── package.json           # Node.js package configuration
├── README.md             # This file
└── create-archive.sh     # Script to create distribution archive
```

### Adding New Tools

To add a new tool:

1. Add the tool definition to the `tools` object in `ups-tools-server.js`
2. Define the tool's `name`, `description`, `inputSchema`, and `handler`
3. Implement the handler function with the tool's logic
4. Test the tool locally before deploying

### Testing

Test individual tools using the MCP inspector or by calling them through watsonx orchestrate.

## License

MIT

## Support

For issues or questions:
- Review the troubleshooting section above
- Check watsonx orchestrate MCP documentation
- Verify all prerequisites are met

## Version History

- **1.0.0** (2026-03-09): Initial release with 9 UPS package management tools
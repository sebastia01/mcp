#!/bin/bash

# UPS Tools MCP Server Archive Creator
# This script creates a distributable archive for importing into watsonx orchestrate

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ARCHIVE_NAME="ups-tools-mcp-server.tar.gz"

echo "Creating UPS Tools MCP Server archive..."
echo "Working directory: $SCRIPT_DIR"

# Check if required files exist
if [ ! -f "$SCRIPT_DIR/ups-tools-server.js" ]; then
    echo "Error: ups-tools-server.js not found"
    exit 1
fi

if [ ! -f "$SCRIPT_DIR/package.json" ]; then
    echo "Error: package.json not found"
    exit 1
fi

# Clean up any existing node_modules and archive
echo "Cleaning up old files..."
rm -rf "$SCRIPT_DIR/node_modules"
rm -f "$SCRIPT_DIR/$ARCHIVE_NAME"

# Install dependencies
echo "Installing dependencies..."
cd "$SCRIPT_DIR"
npm install --production

# Make server executable
echo "Setting executable permissions..."
chmod +x ups-tools-server.js

# Create archive
echo "Creating archive..."
cd "$SCRIPT_DIR/.."
tar -czf "mcp-server/$ARCHIVE_NAME" \
    --exclude="*.tar.gz" \
    --exclude=".git" \
    --exclude=".DS_Store" \
    mcp-server/ups-tools-server.js \
    mcp-server/package.json \
    mcp-server/package-lock.json \
    mcp-server/README.md \
    mcp-server/node_modules

# Verify archive was created
if [ -f "$SCRIPT_DIR/$ARCHIVE_NAME" ]; then
    ARCHIVE_SIZE=$(du -h "$SCRIPT_DIR/$ARCHIVE_NAME" | cut -f1)
    echo ""
    echo "✓ Archive created successfully!"
    echo "  File: $ARCHIVE_NAME"
    echo "  Size: $ARCHIVE_SIZE"
    echo "  Location: $SCRIPT_DIR/$ARCHIVE_NAME"
    echo ""
    echo "To import into watsonx orchestrate:"
    echo "1. Upload the archive file: $ARCHIVE_NAME"
    echo "2. Extract and configure the MCP server"
    echo "3. Set command: node ups-tools-server.js"
    echo ""
else
    echo "Error: Failed to create archive"
    exit 1
fi

# Made with Bob

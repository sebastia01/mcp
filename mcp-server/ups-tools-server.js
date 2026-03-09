#!/usr/bin/env node

/**
 * UPS Tools MCP Server
 * 
 * This MCP server provides tools for UPS package management operations including:
 * - Package tracking
 * - Proof of delivery
 * - Delivery restrictions
 * - Package holds
 * - Priority delivery
 * - Neighbor delivery authorization
 * - MyChoice release setup
 * - Address updates
 * - Fraud hold status checks
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Helper function to generate random data
function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function formatTime(date) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDateTime(date) {
  return `${formatDate(date)} ${formatTime(date)}`;
}

// Tool implementations
const tools = {
  track_package: {
    name: 'track_package',
    description: 'Track a UPS package by tracking number and retrieve its current status, location, and delivery information.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: "The UPS tracking number for the package (e.g., '1Z999AA10123456784')"
        }
      },
      required: ['tracking_number']
    },
    handler: (args) => {
      const { tracking_number } = args;
      const lastChar = tracking_number.slice(-1).toLowerCase();
      const statusMap = {
        'd': 'delivered',
        't': 'in_transit',
        'o': 'out_for_delivery',
        'n': 'not_found'
      };
      
      const selectedStatus = statusMap[lastChar] || 'delivered';
      const now = new Date();
      
      if (selectedStatus === 'delivered') {
        const daysAgo = randomInt(1, 3);
        const deliveryDate = new Date(now - daysAgo * 24 * 60 * 60 * 1000);
        const locations = [
          'Front Porch', 'Back Door', 'Side Entrance', 'Mailroom',
          'Reception Desk', 'Garage', 'With Neighbor at 123 Main St'
        ];
        
        return {
          tracking_number,
          status: 'Delivered',
          current_location: null,
          delivery_date: formatDate(deliveryDate),
          delivery_time: formatTime(deliveryDate),
          delivery_location: randomChoice(locations),
          expected_delivery_date: null,
          last_update: formatDateTime(deliveryDate),
          message: `Package was successfully delivered on ${deliveryDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at ${formatTime(deliveryDate)}`
        };
      } else if (selectedStatus === 'in_transit') {
        const daysUntil = randomInt(1, 3);
        const expectedDate = new Date(now.getTime() + daysUntil * 24 * 60 * 60 * 1000);
        const locations = [
          'Atlanta, GA Distribution Center',
          'Chicago, IL Sorting Facility',
          'Los Angeles, CA Hub',
          'Dallas, TX Distribution Center',
          'New York, NY Sorting Facility',
          'Miami, FL Hub'
        ];
        
        return {
          tracking_number,
          status: 'In Transit',
          current_location: randomChoice(locations),
          delivery_date: null,
          delivery_time: null,
          delivery_location: null,
          expected_delivery_date: formatDate(expectedDate),
          last_update: formatDateTime(now),
          message: `Package is in transit. Expected delivery by ${expectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`
        };
      } else if (selectedStatus === 'out_for_delivery') {
        return {
          tracking_number,
          status: 'Out for Delivery',
          current_location: 'On Delivery Vehicle',
          delivery_date: null,
          delivery_time: null,
          delivery_location: null,
          expected_delivery_date: formatDate(now),
          last_update: formatDateTime(now),
          message: `Package is out for delivery and will arrive by end of day today, ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`
        };
      } else {
        return {
          tracking_number,
          status: 'Not Found',
          current_location: null,
          delivery_date: null,
          delivery_time: null,
          delivery_location: null,
          expected_delivery_date: null,
          last_update: formatDateTime(now),
          message: 'Tracking number not found in our system. Please verify the tracking number or contact customer service for assistance.'
        };
      }
    }
  },

  get_proof_of_delivery: {
    name: 'get_proof_of_delivery',
    description: 'Retrieve proof of delivery information for a delivered package, including delivery location, recipient details, and guidance on where to find the package.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the delivered package'
        }
      },
      required: ['tracking_number']
    },
    handler: (args) => {
      const { tracking_number } = args;
      const daysAgo = randomInt(1, 3);
      const deliveryDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      
      return {
        tracking_number,
        delivery_date: formatDate(deliveryDate),
        delivery_time: formatTime(deliveryDate),
        delivery_location: 'Front Porch',
        recipient_name: null,
        signature_available: false,
        photo_available: true,
        delivery_instructions: 'Left at front door as requested',
        search_guidance: 'Check your front porch area. The package was placed near the front door. If you have a porch with furniture or planters, check behind or beside them.'
      };
    }
  },

  check_delivery_restrictions: {
    name: 'check_delivery_restrictions',
    description: 'Check if a package has any delivery restrictions such as signature requirements, age verification, or special handling instructions.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package'
        }
      },
      required: ['tracking_number']
    },
    handler: (args) => {
      const { tracking_number } = args;
      
      return {
        tracking_number,
        has_restrictions: false,
        restriction_types: [],
        requires_signature: false,
        requires_id: false,
        age_verification_required: false,
        special_handling: 'Standard delivery',
        notes: 'No special restrictions apply to this package.'
      };
    }
  },

  initiate_package_hold: {
    name: 'initiate_package_hold',
    description: 'Initiate a hold on a package per UPS Hold Guidelines SOP. This allows customers to pick up packages at UPS locations or hold them for future delivery.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package to hold'
        },
        hold_type: {
          type: 'string',
          description: 'Type of hold',
          enum: ['customer_center', 'future_delivery', 'security_hold']
        },
        hold_location: {
          type: 'string',
          description: 'Preferred UPS Customer Center location (optional, system will assign nearest if not provided)'
        },
        customer_phone: {
          type: 'string',
          description: 'Customer phone number for pickup notification (optional)'
        }
      },
      required: ['tracking_number', 'hold_type']
    },
    handler: (args) => {
      const { tracking_number, hold_type, hold_location, customer_phone } = args;
      const holdUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const confirmation = `HOLD-${randomInt(100000, 999999)}`;
      
      const locations = [
        "UPS Customer Center - 123 Main St, Atlanta, GA 30303",
        "UPS Customer Center - 456 Oak Ave, Chicago, IL 60601",
        "UPS Customer Center - 789 Pine Rd, Los Angeles, CA 90001",
        "UPS Customer Center - 321 Elm St, New York, NY 10001",
        "UPS Customer Center - 654 Maple Dr, Dallas, TX 75201"
      ];
      
      const assignedLocation = hold_location || randomChoice(locations);
      let pickupInstructions, notes;
      
      if (hold_type === 'customer_center') {
        pickupInstructions = `Package will be held at ${assignedLocation} for pickup.

Pickup Requirements:
- Valid government-issued photo ID
- Tracking number: ${tracking_number}
- Confirmation number: ${confirmation}

Hours: Monday-Friday 8:00 AM - 7:00 PM, Saturday 9:00 AM - 3:00 PM

Package will be held until ${holdUntil.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. After this date, package will be returned to sender.`;
        notes = "Customer Center hold initiated successfully. Customer can pick up package during business hours with valid ID.";
      } else if (hold_type === 'future_delivery') {
        pickupInstructions = `Package delivery has been rescheduled.

The package will be held until the requested delivery date and then returned to normal delivery route.

Hold confirmation: ${confirmation}
Package will resume delivery after: ${holdUntil.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
        notes = "Future delivery hold placed. Package will be held and rescheduled for delivery on the requested date.";
      } else {
        pickupInstructions = `Security hold has been placed on this package.

The package requires additional verification before release.

Hold confirmation: ${confirmation}
Customer must contact UPS Security at 1-800-PICK-UPS with:
- Tracking number
- Valid ID
- Proof of address`;
        notes = "Security hold initiated per fraud prevention procedures. Customer must complete verification before package release.";
      }
      
      return {
        tracking_number,
        hold_initiated: true,
        hold_type,
        hold_location: assignedLocation,
        hold_until_date: formatDate(holdUntil),
        confirmation_number: confirmation,
        customer_notification_sent: !!customer_phone,
        pickup_instructions,
        notes
      };
    }
  },

  request_priority_delivery: {
    name: 'request_priority_delivery',
    description: 'Request Priority Customer Assistance (PCA) for same-day or urgent delivery per PCA Process SOP. Use when customer needs package delivered today or has time-critical requirements.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package'
        },
        urgency_reason: {
          type: 'string',
          description: 'Reason for priority delivery (e.g., "medical supplies", "business critical", "perishable items", "time-sensitive documents")'
        },
        customer_available_until: {
          type: 'string',
          description: 'Time customer is available to receive package (e.g., "5:00 PM", "end of business day")'
        }
      },
      required: ['tracking_number', 'urgency_reason']
    },
    handler: (args) => {
      const { tracking_number, urgency_reason, customer_available_until } = args;
      const urgencyLower = urgency_reason.toLowerCase();
      
      const criticalKeywords = ['medical', 'emergency', 'critical', 'life', 'health'];
      const highKeywords = ['business', 'perishable', 'time-sensitive', 'urgent'];
      
      let priorityLevel, additionalFee, deliveryTime, specialInstructions;
      
      if (criticalKeywords.some(k => urgencyLower.includes(k))) {
        priorityLevel = 'Critical';
        additionalFee = 0.0;
        deliveryTime = 'Within 2 hours';
        specialInstructions = `CRITICAL PRIORITY - ${urgency_reason}. Deliver immediately. Contact customer at provided number before delivery.`;
      } else if (highKeywords.some(k => urgencyLower.includes(k))) {
        priorityLevel = 'High';
        additionalFee = 25.00;
        deliveryTime = customer_available_until ? 'Within 4 hours' : 'By end of business day';
        specialInstructions = `HIGH PRIORITY - ${urgency_reason}. Prioritize this delivery. Customer available until ${customer_available_until || 'end of day'}.`;
      } else {
        priorityLevel = 'Standard';
        additionalFee = 15.00;
        deliveryTime = 'By end of business day';
        specialInstructions = `Priority delivery requested - ${urgency_reason}. Deliver today if possible.`;
      }
      
      const confirmation = `PCA-${randomInt(100000, 999999)}`;
      const notes = `PCA Request Approved - Confirmation: ${confirmation}

Priority Level: ${priorityLevel}
Estimated Delivery: ${deliveryTime}
Reason: ${urgency_reason}

Driver has been notified and will prioritize this delivery.
Customer will receive notification when package is 10 stops away.

${additionalFee > 0 ? `Additional fee of $${additionalFee.toFixed(2)} will be charged to customer account.` : 'No additional fee for critical delivery.'}

Agent should:
1. Confirm customer contact information is current
2. Advise customer to be available for delivery
3. Provide confirmation number for reference
4. Set expectation for delivery timeframe`;
      
      return {
        tracking_number,
        pca_approved: true,
        priority_level: priorityLevel,
        estimated_delivery_time: deliveryTime,
        special_instructions: specialInstructions,
        driver_notified: true,
        additional_fee: additionalFee,
        confirmation_number: confirmation,
        notes
      };
    }
  },

  authorize_neighbor_delivery: {
    name: 'authorize_neighbor_delivery',
    description: 'Authorize delivery to a neighbor\'s address per Package Intentionally Delivered to Neighboring Location SOP. Use when customer requests package be delivered to a neighbor.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package'
        },
        neighbor_address: {
          type: 'string',
          description: 'Complete address of the neighbor who will receive the package'
        },
        neighbor_name: {
          type: 'string',
          description: 'Name of the neighbor (optional but recommended)'
        },
        customer_phone: {
          type: 'string',
          description: 'Customer phone number for confirmation (optional)'
        }
      },
      required: ['tracking_number', 'neighbor_address']
    },
    handler: (args) => {
      const { tracking_number, neighbor_address, neighbor_name, customer_phone } = args;
      const authCode = `NBR-${randomInt(100000, 999999)}`;
      
      const deliveryInstructions = `NEIGHBOR DELIVERY AUTHORIZED - Code: ${authCode}

Deliver to: ${neighbor_address}
${neighbor_name ? `Attention: ${neighbor_name}` : 'Attention: Resident'}

Original recipient has authorized this alternate delivery location.

Driver must:
1. Obtain signature from person at neighbor address
2. Note authorization code on delivery record
3. Take delivery photo if possible
4. Leave InfoNotice at original address indicating neighbor delivery

Package liability transfers to customer upon neighbor acceptance.`;

      const customerNotification = `Customer will receive:
1. Email notification when delivered to neighbor
2. SMS notification if phone number provided: ${customer_phone || 'Not provided'}
3. Tracking update showing neighbor delivery location

Customer has been advised:
- They are responsible for retrieving package from neighbor
- UPS liability ends upon delivery to authorized location
- They should contact neighbor to arrange pickup`;

      const notes = `Neighbor Delivery Authorization: ${authCode}

IMPORTANT AGENT REMINDERS:
1. Customer must acknowledge they are responsible for retrieving package from neighbor
2. Customer liability begins when package is delivered to neighbor
3. UPS is not responsible for package after successful neighbor delivery
4. Customer should verify neighbor is willing to accept package
5. Original delivery address will receive InfoNotice with neighbor location

Documentation:
- Authorization recorded in system
- Customer verbal consent obtained
- Neighbor address verified as nearby location

This authorization is valid for this delivery only. Future deliveries require new authorization.`;
      
      return {
        tracking_number,
        authorized: true,
        neighbor_address,
        neighbor_name: neighbor_name || null,
        authorization_code: authCode,
        delivery_instructions: deliveryInstructions,
        customer_notification: customerNotification,
        liability_acknowledged: true,
        notes
      };
    }
  },

  setup_mychoice_release: {
    name: 'setup_mychoice_release',
    description: 'Set up UPS My Choice authorized release options per My Choice Authorized Release SOP. Allows packages to be left without signature at specified locations.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package'
        },
        release_option: {
          type: 'string',
          description: 'Release option',
          enum: ['front_door', 'back_door', 'side_door', 'garage', 'porch', 'mailroom', 'neighbor']
        },
        specific_location: {
          type: 'string',
          description: 'Specific location details (e.g., "behind planter on front porch", "inside garage on left")'
        },
        waive_signature: {
          type: 'boolean',
          description: 'Whether to waive signature requirement'
        },
        special_instructions: {
          type: 'string',
          description: 'Additional delivery instructions for driver'
        }
      },
      required: ['tracking_number', 'release_option']
    },
    handler: (args) => {
      const { tracking_number, release_option, specific_location, waive_signature, special_instructions } = args;
      const authCode = `MCR-${randomInt(100000, 999999)}`;
      
      const locationMap = {
        front_door: 'Front Door',
        back_door: 'Back Door',
        side_door: 'Side Entrance',
        garage: 'Garage',
        porch: 'Front Porch',
        mailroom: 'Building Mailroom',
        neighbor: 'Neighbor (address must be specified)'
      };
      
      let locationDesc = locationMap[release_option] || release_option;
      if (specific_location) {
        locationDesc += ` - ${specific_location}`;
      }
      
      const deliveryInstructions = `AUTHORIZED RELEASE - Authorization Code: ${authCode}

Release Location: ${locationDesc}

Driver Instructions:
1. Leave package at specified location
2. Take delivery photo
3. Ensure package is protected from weather if possible
4. Do not leave if location appears unsafe

${special_instructions || ''}

Customer has authorized release without signature.`;

      const notes = `My Choice Authorized Release Setup Complete

Release Location: ${locationDesc}
Authorization Code: ${authCode}

IMPORTANT REMINDERS:
1. Customer assumes liability once package is released
2. UPS is not responsible for packages after authorized release
3. Customer should ensure release location is secure
4. Driver will take photo as proof of delivery
5. Customer will receive notification with delivery photo

These preferences have been saved for future deliveries to this address.
Customer can modify preferences anytime through My Choice account.

EXCEPTIONS - Release will NOT occur if:
- Weather conditions make location unsafe
- Location appears insecure or suspicious activity observed
- Package value exceeds release threshold
- Sender requires signature`;
      
      return {
        tracking_number,
        setup_successful: true,
        release_option,
        release_location: locationDesc,
        signature_waived: waive_signature || false,
        authorization_code: authCode,
        delivery_instructions: deliveryInstructions,
        customer_preferences_saved: true,
        notes
      };
    }
  },

  update_delivery_address: {
    name: 'update_delivery_address',
    description: 'Update the delivery address for a package in transit per My Choice Authorized Release Options SOP. Use when customer has moved or needs package delivered to a different address.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package'
        },
        new_street_address: {
          type: 'string',
          description: 'New street address for delivery'
        },
        new_city: {
          type: 'string',
          description: 'New city for delivery'
        },
        new_state: {
          type: 'string',
          description: 'New state for delivery (2-letter code)'
        },
        new_zip_code: {
          type: 'string',
          description: 'New ZIP code for delivery'
        },
        reason_for_change: {
          type: 'string',
          description: 'Reason for address change (e.g., "customer moved", "incorrect address", "temporary location")'
        },
        customer_phone: {
          type: 'string',
          description: 'Customer phone number for delivery confirmation (optional)'
        }
      },
      required: ['tracking_number', 'new_street_address', 'new_city', 'new_state', 'new_zip_code']
    },
    handler: (args) => {
      const { tracking_number, new_street_address, new_city, new_state, new_zip_code, reason_for_change, customer_phone } = args;
      
      const newAddress = `${new_street_address}, ${new_city}, ${new_state} ${new_zip_code}`;
      const originalAddresses = [
        "123 Oak Street, Atlanta, GA 30303",
        "456 Maple Avenue, Chicago, IL 60601",
        "789 Pine Road, Los Angeles, CA 90001",
        "321 Elm Street, New York, NY 10001",
        "654 Cedar Drive, Dallas, TX 75201"
      ];
      const originalAddress = randomChoice(originalAddresses);
      
      const confirmation = `ADR-${randomInt(100000, 999999)}`;
      const newDeliveryDate = new Date(Date.now() + randomInt(1, 2) * 24 * 60 * 60 * 1000);
      
      const deliveryInstructions = `ADDRESS CHANGE CONFIRMED - Confirmation: ${confirmation}

Original Address: ${originalAddress}
New Address: ${newAddress}

Package has been rerouted to the new delivery address.

Delivery Updates:
1. Package routing updated in system
2. Driver will be notified of address change
3. New estimated delivery: ${newDeliveryDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
4. Customer will receive tracking update with new address
5. Delivery photo will be taken at new location

${reason_for_change ? `Reason for change: ${reason_for_change}` : ''}

IMPORTANT:
- Ensure someone is available at new address to receive package
- If signature required, adult must be present
- Customer can track package with updated delivery information`;

      const notes = `Address Update Successful - Confirmation: ${confirmation}

CHANGE DETAILS:
From: ${originalAddress}
To: ${newAddress}
${reason_for_change ? `Reason: ${reason_for_change}` : ''}

NEW DELIVERY INFORMATION:
- Estimated Delivery: ${newDeliveryDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
- Package rerouted to new address
- Tracking updated with new location
- Customer notification sent${customer_phone ? ` to ${customer_phone}` : ''}

AGENT REMINDERS:
1. Address change may add 1-2 days to delivery time due to rerouting
2. Customer should verify new address is correct
3. If package requires signature, ensure someone will be available
4. Customer can set up My Choice preferences for new address
5. Future deliveries to this customer may need address verification

LIMITATIONS:
- Address changes not available for packages already out for delivery
- Some high-value or restricted packages may require additional verification
- International address changes may not be possible
- Address must be within UPS service area

My Choice members can update delivery preferences for the new address including:
- Authorized release locations
- Delivery instructions
- Signature requirements
- Vacation holds`;
      
      return {
        tracking_number,
        update_successful: true,
        original_address: originalAddress,
        new_address: newAddress,
        confirmation_number: confirmation,
        estimated_delivery_date: formatDate(newDeliveryDate),
        delivery_instructions: deliveryInstructions,
        customer_notification_sent: !!customer_phone,
        notes
      };
    }
  },

  check_fraud_hold_status: {
    name: 'check_fraud_hold_status',
    description: 'Check if a package has a fraud or security hold per Fraud and Security FRAUDHOLD-US Scan Intercepts SOP. Provides information on hold reason and release process.',
    inputSchema: {
      type: 'object',
      properties: {
        tracking_number: {
          type: 'string',
          description: 'The UPS tracking number for the package'
        }
      },
      required: ['tracking_number']
    },
    handler: (args) => {
      const { tracking_number } = args;
      
      return {
        tracking_number,
        has_fraud_hold: false,
        hold_type: null,
        hold_reason: null,
        hold_initiated_date: null,
        verification_required: [],
        release_process: 'No fraud or security hold on this package. Package is processing normally.',
        estimated_resolution_time: null,
        contact_information: '',
        notes: 'Package has no fraud or security holds. Continue with normal customer service procedures.'
      };
    }
  }
};

// Create MCP server
const server = new Server(
  {
    name: 'ups-tools-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: Object.values(tools).map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema
    }))
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  const tool = tools[name];
  if (!tool) {
    throw new Error(`Unknown tool: ${name}`);
  }
  
  try {
    const result = tool.handler(args);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: error.message }, null, 2)
        }
      ],
      isError: true
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('UPS Tools MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});

// Made with Bob

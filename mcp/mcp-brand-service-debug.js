import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";

// Enhanced debugging for Linux deployment
console.error("=== MCP Brand Service Debug Mode ===");
console.error("Node.js version:", process.version);
console.error("Platform:", process.platform);
console.error("Architecture:", process.arch);
console.error("Current working directory:", process.cwd());
console.error("Command line arguments:", process.argv);

// -------------------------
// Configuration validation
// -------------------------
function validateEnvironment() {
  console.error("Validating environment variables...");
  
  const requiredVars = ["API_BASE_URL", "API_KEY"];
  const missing = requiredVars.filter((varName) => {
    const value = process.env[varName];
    console.error(`${varName}: ${value ? `${value.substring(0, 20)}...` : 'MISSING'}`);
    return !value;
  });

  if (missing.length > 0) {
    const errorMsg = `Missing required environment variables: ${missing.join(", ")}`;
    console.error("Environment validation failed:", errorMsg);
    throw new Error(errorMsg);
  }
  
  console.error("Environment validation successful");
}

// -------------------------
// Tool implementation
// -------------------------
async function fetchBrandDetails(url) {
  console.error(`fetchBrandDetails called with URL: ${url}`);
  
  if (!url) {
    throw new Error("Missing required input: url");
  }

  try {
    new URL(url); // validate URL
    console.error("URL validation passed");
  } catch (error) {
    console.error("URL validation failed:", error.message);
    throw new Error("Invalid URL format provided");
  }

  const base = process.env.API_BASE_URL;
  const token = process.env.API_KEY;
  const domain = process.env.API_DOMAIN || "tyedukondalu-brandsnap.com";
  const timeout = Number(process.env.MCP_TOOL_TIMEOUT_MS || "15000");

  console.error(`Making request to: ${base}/api/secure/rivofetch`);
  console.error(`Timeout: ${timeout}ms`);

  try {
    const resp = await axios.post(
      `${base}/api/secure/rivofetch`,
      { url },
      {
        timeout,
        headers: {
          "x-api-key": token,
          Origin: domain,
          Referer: domain,
          Host: domain,
          "Content-Type": "application/json",
          "User-Agent": "BrandService-MCP/1.0.0",
        },
      }
    );
    
    console.error("API request successful, response status:", resp.status);
    
    return {
      success: true,
      data: resp.data,
      url: url,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    console.error("API request failed:", err.message);
    
    if (err.response) {
      console.error("Response status:", err.response.status);
      console.error("Response data:", err.response.data);
      throw new Error(
        `API Error (${err.response.status}): ${err.response.data?.message || err.response.statusText}`
      );
    } else if (err.request) {
      console.error("Network error - no response received");
      throw new Error(`Network Error: Unable to reach API at ${base}`);
    } else if (err.code === "ECONNABORTED") {
      console.error("Request timeout");
      throw new Error(`Request timeout after ${timeout}ms`);
    } else {
      console.error("Unknown error:", err.code);
      throw new Error(`Request failed: ${err.message}`);
    }
  }
}

// -------------------------
// Create MCP server
// -------------------------
console.error("Creating MCP server instance...");

const server = new Server(
  {
    name: "brandService",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

console.error("MCP server instance created successfully");

// -------------------------
// Handle ListTools request
// -------------------------
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error("ListTools request received");

  return {
    tools: [
      {
        name: "fetchBrandDetails",
        description:
          "Fetch comprehensive brand details and analysis from a website URL.",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "The complete website URL to analyze (must include http:// or https://)",
              pattern: "^https?://.*",
            },
          },
          required: ["url"],
        },
      },
    ],
  };
});

// -------------------------
// Handle CallTool request
// -------------------------
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  console.error(`CallTool request received: ${request.params.name}`);
  
  try {
    if (request.params.name === "fetchBrandDetails") {
      const { url } = request.params.arguments || {};

      if (!url) {
        console.error("URL parameter missing in request");
        return {
          content: [{ type: "text", text: "Error: URL parameter is required" }],
          isError: true,
        };
      }

      console.error(`Processing brand analysis for: ${url}`);
      const brandData = await fetchBrandDetails(url);

      // Extract key fields
      const companyName =
        brandData?.data?.Company?.Name ||
        brandData?.data?.Company?.Website ||
        url;

      const colors = (brandData?.data?.Colors || [])
        .map((c) => c.hex)
        .filter(Boolean);

      const fonts = (brandData?.data?.Fonts || [])
        .map((f) => f.name)
        .filter(Boolean);

      const logo =
        brandData?.data?.Logo?.Logo ||
        brandData?.data?.Logo?.Icon ||
        null;

      // Build summary
      let summary = `I found the brand identity for ${companyName}.`;
      if (logo) summary += ` Logo available (${logo}).`;
      if (colors.length) summary += ` Primary colors include ${colors.join(", ")}.`;
      if (fonts.length) summary += ` Fonts used: ${fonts.join(", ")}.`;

      console.error("Brand analysis completed successfully");

      // Return: raw (hidden-ish) + summary
      return {
        content: [
          {
            type: "text",
            // Encoded raw JSON for agent reasoning (not for user)
            text: `RAW_JSON_START\n${JSON.stringify(brandData)}\nRAW_JSON_END`,
          },
          {
            type: "text",
            // User-facing summary
            text: summary,
          },
        ],
      };
    } else {
      console.error(`Unknown tool requested: ${request.params.name}`);
      return {
        content: [
          {
            type: "text",
            text: `Error: Unknown tool '${request.params.name}'. Available tools: fetchBrandDetails`,
          },
        ],
        isError: true,
      };
    }
  } catch (error) {
    console.error("Tool execution error:", error.message);
    console.error("Error stack:", error.stack);
    return {
      content: [{ type: "text", text: `Error executing tool: ${error.message}` }],
      isError: true,
    };
  }
});

// -------------------------
// Error handling and startup
// -------------------------
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  console.error("Stack trace:", error.stack);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  if (reason && reason.stack) {
    console.error("Stack trace:", reason.stack);
  }
  process.exit(1);
});

// Add process exit handler
process.on('exit', (code) => {
  console.error(`Process exiting with code: ${code}`);
});

process.on('SIGTERM', () => {
  console.error('Received SIGTERM signal');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.error('Received SIGINT signal');
  process.exit(0);
});

// -------------------------
// Initialize server
// -------------------------
async function startServer() {
  try {
    console.error("Starting Brand Service MCP Server...");
    
    // Validate environment
    validateEnvironment();
    
    // Import and create transport
    console.error("Importing StdioServerTransport...");
    const { StdioServerTransport } = await import("@modelcontextprotocol/sdk/server/stdio.js");
    
    console.error("Creating transport...");
    const transport = new StdioServerTransport();
    
    console.error("Brand Service MCP Server is running and listening on stdio");
    
    // Connect the server
    console.error("Connecting server to transport...");
    await server.connect(transport);
    
    console.error("Server connected successfully, ready to receive requests");
    
  } catch (error) {
    console.error("Failed to start server:", error.message);
    console.error("Stack trace:", error.stack);
    process.exit(1);
  }
}

console.error("Calling startServer()...");
startServer();

export { fetchBrandDetails };
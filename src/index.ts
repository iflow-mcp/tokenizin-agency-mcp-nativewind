import {
  Server,
} from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { transformComponent } from "./transformer/transformComponent.js";
import { transformDirectory } from "./transformer/transformDirectory.js";
import { analyzeComponent } from "./transformer/analyzeComponent.js";

const transport = new StdioServerTransport();
const server = new Server(
  { name: "@iflow-mcp/tokenizin-agency-mcp-nativewind", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// Register tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "transform-component",
        description: "Transform a single component from Tailwind to NativeWind",
        inputSchema: {
          type: "object",
          properties: {
            code: {
              type: "string",
              description: "The component code to transform",
            },
          },
          required: ["code"],
        },
      },
      {
        name: "transform-directory",
        description: "Transform all components in a directory from Tailwind to NativeWind",
        inputSchema: {
          type: "object",
          properties: {
            directory: {
              type: "string",
              description: "The directory path containing components to transform",
            },
          },
          required: ["directory"],
        },
      },
      {
        name: "analyze-component",
        description: "Analyze Tailwind usage in a component",
        inputSchema: {
          type: "object",
          properties: {
            code: {
              type: "string",
              description: "The component code to analyze",
            },
          },
          required: ["code"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: string;
    
    switch (name) {
      case "transform-component":
        if (!args || typeof args.code !== 'string') {
          throw new Error("Missing required parameter: code");
        }
        result = await transformComponent({ code: args.code });
        break;
      case "transform-directory":
        if (!args || typeof args.directory !== 'string') {
          throw new Error("Missing required parameter: directory");
        }
        result = await transformDirectory({ directory: args.directory });
        break;
      case "analyze-component":
        if (!args || typeof args.code !== 'string') {
          throw new Error("Missing required parameter: code");
        }
        result = await analyzeComponent({ code: args.code });
        break;
      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: "text",
          text: result,
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

await server.connect(transport);

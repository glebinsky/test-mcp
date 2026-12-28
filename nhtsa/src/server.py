from fastmcp import FastMCP

from tools.safety import register_safety_tools
from tools.vpic import decode_vin, decode_vin_batch, get_models

mcp = FastMCP("NHTSA Server")

register_safety_tools(mcp)

mcp.tool(decode_vin)
mcp.tool(decode_vin_batch)
mcp.tool(get_models)

if __name__ == "__main__":
    mcp.run(transport="http", host="0.0.0.0", port=8000)

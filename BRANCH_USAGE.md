# Branch Switching in SNOMED MCP Server

The SNOMED MCP Server now supports dynamic branch switching, allowing you to work with different SNOMED CT branches during your session.

## New Tools Available

### 1. `list_branches`
Lists all available SNOMED CT branches from the server.

**Usage:**
```json
{
  "tool": "list_branches"
}
```

**Response:** Returns an array of branch objects with information about each branch including:
- `path`: Branch path (e.g., "MAIN", "MAIN/SNOMEDCT-IN-DRUG")
- `containsContent`: Whether the branch has content
- `locked`: Branch lock status
- `creation`: Creation timestamp
- `versionsReplacedCounts`: Statistics about replaced versions

### 2. `switch_branch`
Switches the current working branch for all subsequent operations.

**Usage:**
```json
{
  "tool": "switch_branch",
  "arguments": {
    "branchPath": "MAIN/SNOMEDCT-IN-DRUG"
  }
}
```

**Response:** Confirmation of branch switch with new branch information.

### 3. Enhanced `get_server_status`
Now includes current branch information in the response.

**Additional fields:**
- `currentBranch`: The currently selected branch path

## Example Workflow

1. **List available branches:**
   ```json
   { "tool": "list_branches" }
   ```

2. **Switch to a specific branch:**
   ```json
   {
     "tool": "switch_branch",
     "arguments": { "branchPath": "MAIN/SNOMEDCT-IN-DRUG" }
   }
   ```

3. **Search concepts in the new branch:**
   ```json
   {
     "tool": "search_concepts",
     "arguments": { "term": "aspirin" }
   }
   ```

4. **Check current status:**
   ```json
   { "tool": "get_server_status" }
   ```

## Implementation Details

- Branch switching validates that the target branch exists and contains content
- All subsequent concept operations (search, get details, relationships, etc.) will use the selected branch
- The server remembers the current branch throughout the session
- Fallback server handling is reset when switching branches
- Default branch is "MAIN" if no explicit switch is made
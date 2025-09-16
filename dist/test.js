import { SnomedClient } from './snomed-client.js';
const SNOMED_CONFIG = {
    baseUrl: 'https://browser.ihtsdotools.org/snowstorm/snomed-ct/MAIN',
    fhirBaseUrl: 'https://snowstorm.ihtsdotools.org/fhir',
    fallbackBaseUrl: 'http://65.20.69.122:8080/MAIN',
    fallbackFhirBaseUrl: 'http://65.20.69.122:8080/fhir'
};
async function testSnomedClient() {
    const client = new SnomedClient(SNOMED_CONFIG);
    console.log('Testing SNOMED CT MCP Server...\n');
    try {
        // Test server status first
        console.log('0. Testing server status...');
        const serverInfo = client.getCurrentServerInfo();
        console.log(`Current server: ${serverInfo.baseUrl}`);
        console.log(`Using fallback: ${serverInfo.usingFallback}\n`);
        // Test 1: Search for concepts
        console.log('1. Testing concept search...');
        const searchResults = await client.searchConcepts('heart attack', 5);
        console.log(`Found ${searchResults.total} concepts for "heart attack"`);
        console.log(`First result: ${searchResults.items[0]?.pt?.term || 'No results'}`);
        // Show server info after the request (may have switched to fallback)
        const newServerInfo = client.getCurrentServerInfo();
        console.log(`Server after request: ${newServerInfo.baseUrl} (fallback: ${newServerInfo.usingFallback})\n`);
        if (searchResults.items.length > 0) {
            const conceptId = searchResults.items[0].conceptId;
            // Test 2: Get concept details
            console.log('2. Testing concept details...');
            const concept = await client.getConcept(conceptId);
            console.log(`Concept: ${concept.pt?.term} (${concept.conceptId})\n`);
            // Test 3: Get concept descriptions
            console.log('3. Testing concept descriptions...');
            const descriptions = await client.getConceptDescriptions(conceptId);
            console.log(`Found ${descriptions.length} descriptions\n`);
            // Test 4: Get concept relationships
            console.log('4. Testing concept relationships...');
            const relationships = await client.getConceptRelationships(conceptId);
            console.log(`Found ${relationships.length} relationships\n`);
            // Test 5: Get concept children
            console.log('5. Testing concept children...');
            const children = await client.getConceptChildren(conceptId);
            console.log(`Found ${children.length} child concepts\n`);
            // Test 6: Get concept parents
            console.log('6. Testing concept parents...');
            const parents = await client.getConceptParents(conceptId);
            console.log(`Found ${parents.length} parent concepts\n`);
        }
        // Test 7: ECL search
        console.log('7. Testing ECL search...');
        const eclResults = await client.searchByEcl('< 404684003', 5); // Clinical findings
        console.log(`Found ${eclResults.total} clinical findings using ECL\n`);
        console.log('All tests completed successfully! ✅');
    }
    catch (error) {
        console.error('Test failed:', error);
    }
}
testSnomedClient();
//# sourceMappingURL=test.js.map
const fs = require('fs').promises;
const path = require('path');

async function resetData() {
  const filePath = path.join(__dirname, 'data', 'todos.json');
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, '[]', 'utf8');
  console.log('Test data reset to an empty todo list.');
}

resetData().catch((error) => {
  console.error('Failed to reset test data:', error);
  process.exit(1);
});

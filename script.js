// The places on the page we'll use
const statusMessage = document.getElementById('status');
const parkList = document.getElementById('park-list');
const filterForm = document.getElementById('filters');
const searchBox = document.getElementById('search-name');
const typeMenu = document.getElementById('filter-type');

let allParks = [];
let statusTimer;

// Build one list entry for one park
function makeParkItem(park) {
  const item = document.createElement('li');

  const heading = document.createElement('h3');
  heading.textContent = park.parkName || 'Unnamed park';
  item.appendChild(heading);

  const size = park.prkAcreage
    ? park.prkAcreage.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' acres'
    : null;

  const details = [
    ['Type', park.parkClass],
    ['Address', park.parkAddr],
    ['Size', size],
    ['Run by', park.parkOprtr],
    ['Amenities', park.bcrpAmnty]
  ];

  for (const [label, value] of details) {
    if (!value) continue; // skip anything the data leaves blank
    const line = document.createElement('p');
    const labelText = document.createElement('strong');
    labelText.textContent = label + ': ';
    line.append(labelText, value);
    item.appendChild(line);
  }

  return item;
}

// Show only the parks that match the search box and type menu
function showParks() {
  const searchText = searchBox.value.trim().toLowerCase();
  const chosenType = typeMenu.value;

  const matches = allParks.filter(park => {
    const text = `${park.parkName || ''} ${park.parkAddr || ''}`.toLowerCase();
    const matchesText = text.includes(searchText);
    const matchesType = chosenType === '' || park.parkClass === chosenType;
    return matchesText && matchesType;
  });

  parkList.replaceChildren(...matches.map(makeParkItem));

  // Wait until typing pauses before updating the message,
  // so screen readers aren't interrupted on every key press
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    if (matches.length === 0) {
      statusMessage.textContent = 'No parks match. Try a different name, street or type.';
    } else if (matches.length === allParks.length) {
      statusMessage.textContent = `Showing all ${allParks.length} parks.`;
    } else {
      statusMessage.textContent = `Showing ${matches.length} of ${allParks.length} parks.`;
    }
  }, 600);
}

// Fill the type menu with the categories found in the data
function fillTypeMenu() {
  const types = [...new Set(allParks.map(park => park.parkClass).filter(Boolean))].sort();
  for (const type of types) {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type;
    typeMenu.appendChild(option);
  }
}

// Load the data file, then set everything up
async function loadParks() {
  try {
    const response = await fetch('parks.json');
    const data = await response.json();
    allParks = data.features.map(feature => feature.attributes);
    fillTypeMenu();
    showParks();
  } catch (error) {
    statusMessage.textContent = 'Sorry, the park list could not be loaded.';
  }
}

searchBox.addEventListener('input', showParks);
typeMenu.addEventListener('change', showParks);
filterForm.addEventListener('submit', event => event.preventDefault());

loadParks();
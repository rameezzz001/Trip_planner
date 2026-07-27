// AI Trip Planner - Core Application Logic & Virtual Agent Engine

let currentStep = 1;
const totalSteps = 4;
let currentTripData = null;

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  setupOptionCards();
  setInitialDates();
});

// Setup click handlers for option cards
function setupOptionCards() {
  document.querySelectorAll('.option-card').forEach(card => {
    const input = card.querySelector('input');
    if (!input) return;

    card.addEventListener('click', (e) => {
      if (e.target !== input) {
        input.checked = !input.checked;
      }
      if (input.type === 'checkbox') {
        card.classList.toggle('selected', input.checked);
      } else if (input.type === 'radio') {
        document.querySelectorAll(`input[name="${input.name}"]`).forEach(r => {
          r.closest('.option-card').classList.remove('selected');
        });
        if (input.checked) card.classList.add('selected');
      }
    });
  });
}

function setInitialDates() {
  const today = new Date();
  const dep = new Date(today);
  dep.setDate(dep.getDate() + 30);
  const ret = new Date(dep);
  ret.setDate(ret.getDate() + 5);

  document.getElementById('departureDate').value = dep.toISOString().split('T')[0];
  document.getElementById('returnDate').value = ret.toISOString().split('T')[0];
}

// Wizard Step Navigation
function changeStep(delta) {
  if (delta === 1 && !validateCurrentStep()) return;
  currentStep += delta;
  if (currentStep < 1) currentStep = 1;
  if (currentStep > totalSteps) currentStep = totalSteps;
  updateWizardUI();
}

function goToStep(step) {
  if (step > currentStep && !validateCurrentStep()) return;
  currentStep = step;
  updateWizardUI();
}

function validateCurrentStep() {
  if (currentStep === 1) {
    const start = document.getElementById('startLocation').value.trim();
    const dest = document.getElementById('destination').value.trim();
    const dep = document.getElementById('departureDate').value;
    const ret = document.getElementById('returnDate').value;

    if (!start || !dest || !dep || !ret) {
      alert('Please fill in starting location, destination, and valid travel dates.');
      return false;
    }
    if (new Date(ret) < new Date(dep)) {
      alert('Return date must be on or after departure date.');
      return false;
    }
  } else if (currentStep === 2) {
    const budget = document.getElementById('budget').value;
    if (!budget || budget <= 0) {
      alert('Please enter a valid total budget amount.');
      return false;
    }
  }
  return true;
}

function updateWizardUI() {
  for (let i = 1; i <= totalSteps; i++) {
    const stepEl = document.getElementById(`formStep${i}`);
    const indicator = document.getElementById(`stepIndicator${i}`);

    if (i === currentStep) {
      stepEl.classList.add('active');
      indicator.classList.add('active');
      indicator.classList.remove('completed');
    } else {
      stepEl.classList.remove('active');
      indicator.classList.remove('active');
      if (i < currentStep) indicator.classList.add('completed');
      else indicator.classList.remove('completed');
    }
  }

  document.getElementById('prevBtn').style.display = currentStep > 1 ? 'inline-flex' : 'none';
  document.getElementById('nextBtn').style.display = currentStep < totalSteps ? 'inline-flex' : 'none';
  document.getElementById('submitBtn').style.display = currentStep === totalSteps ? 'inline-flex' : 'none';
}

// Preset Trip Loader
function loadPreset(presetKey) {
  const presets = {
    paris: {
      start: 'New York, USA',
      dest: 'Paris, France',
      budget: 3500,
      curr: '€',
      style: 'Luxury',
      interests: ['Historical Places', 'Food', 'Shopping', 'Photography'],
      transport: 'Flight & High-Speed Rail',
      hotel: 'Cozy Boutique Hotel with Breakfast',
      food: 'Local Authentic & Michelin/Top Rated'
    },
    tokyo: {
      start: 'London, UK',
      dest: 'Tokyo, Japan',
      budget: 2800,
      curr: '$',
      style: 'Mid-range',
      interests: ['Food', 'Shopping', 'Adventure', 'Photography', 'Historical Places'],
      transport: 'Metro & Public Transit',
      hotel: 'Central & Walking Distance to Attractions',
      food: 'Street Food & Night Markets'
    },
    swiss: {
      start: 'Berlin, Germany',
      dest: 'Interlaken & Lucerne, Switzerland',
      budget: 3200,
      curr: '€',
      style: 'Mid-range',
      interests: ['Nature', 'Adventure', 'Photography', 'Wildlife'],
      transport: 'Flight & High-Speed Rail',
      hotel: 'Central & Walking Distance to Attractions',
      food: 'Local Authentic & Michelin/Top Rated'
    },
    bali: {
      start: 'Sydney, Australia',
      dest: 'Bali, Indonesia',
      budget: 1200,
      curr: '$',
      style: 'Backpacking',
      interests: ['Beaches', 'Nature', 'Spiritual', 'Food', 'Adventure'],
      transport: 'Walking & Local Bus',
      hotel: 'Budget Friendly & Transit Accessible',
      food: 'Street Food & Night Markets'
    }
  };

  const data = presets[presetKey];
  if (!data) return;

  document.getElementById('startLocation').value = data.start;
  document.getElementById('destination').value = data.dest;
  document.getElementById('budget').value = data.budget;
  document.getElementById('currency').value = data.curr;
  document.getElementById('travelStyle').value = data.style;
  document.getElementById('transportPref').value = data.transport;
  document.getElementById('hotelPref').value = data.hotel;
  document.getElementById('foodPref').value = data.food;

  // Set checkboxes
  document.querySelectorAll('#interestsContainer input[type="checkbox"]').forEach(cb => {
    cb.checked = data.interests.includes(cb.value);
    cb.closest('.option-card').classList.toggle('selected', cb.checked);
  });

  goToStep(1);
  generateTripPlan();
}

// Generate Trip Plan with Multi-Agent Simulation
function generateTripPlan() {
  if (!validateCurrentStep()) return;

  const modal = document.getElementById('agentModal');
  modal.classList.add('active');

  // Reset log highlights
  for (let i = 1; i <= 8; i++) {
    const el = document.getElementById(`log${i}`);
    el.classList.remove('active', 'done');
  }

  // Simulate agent execution progression
  let agentIndex = 1;
  const interval = setInterval(() => {
    if (agentIndex > 1) {
      document.getElementById(`log${agentIndex - 1}`).classList.remove('active');
      document.getElementById(`log${agentIndex - 1}`).classList.add('done');
    }
    if (agentIndex <= 8) {
      document.getElementById(`log${agentIndex}`).classList.add('active');
      agentIndex++;
    } else {
      clearInterval(interval);
      setTimeout(() => {
        modal.classList.remove('active');
        buildAndRenderTrip();
      }, 500);
    }
  }, 350);
}

// Build and Render Output
function buildAndRenderTrip() {
  const startLoc = document.getElementById('startLocation').value.trim();
  const destination = document.getElementById('destination').value.trim();
  const depDateVal = document.getElementById('departureDate').value;
  const retDateVal = document.getElementById('returnDate').value;
  const travelers = parseInt(document.getElementById('travelers').value) || 2;
  const budget = parseFloat(document.getElementById('budget').value) || 2000;
  const curr = document.getElementById('currency').value;
  const style = document.getElementById('travelStyle').value;
  const transportPref = document.getElementById('transportPref').value;
  const hotelPref = document.getElementById('hotelPref').value;
  const foodPref = document.getElementById('foodPref').value;
  const specialReq = document.getElementById('specialReq').value.trim();

  // Selected interests
  const interests = Array.from(document.querySelectorAll('#interestsContainer input:checked')).map(cb => cb.value);

  // Calculate days
  const d1 = new Date(depDateVal);
  const d2 = new Date(retDateVal);
  const diffTime = Math.abs(d2 - d1);
  const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

  currentTripData = {
    startLoc, destination, depDateVal, retDateVal, totalDays, travelers, budget, curr, style,
    transportPref, hotelPref, foodPref, specialReq, interests
  };

  // Render Sections
  renderTripSummaryHeader(currentTripData);
  renderBudgetSummary(currentTripData);
  renderHotelRecommendations(currentTripData);
  renderTransportationPlan(currentTripData);
  renderDailyItinerary(currentTripData);
  renderWeatherAndPacking(currentTripData);
  renderLocalRecommendations(currentTripData);
  renderSafetyAdvice(currentTripData);

  // Show Output Section
  document.getElementById('wizardCard').style.display = 'none';
  document.getElementById('outputSection').classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  document.getElementById('wizardCard').style.display = 'block';
  document.getElementById('outputSection').classList.remove('active');
  goToStep(1);
}

// 1. Trip Summary Header
function renderTripSummaryHeader(data) {
  const container = document.getElementById('tripSummaryHeader');
  const interestsTag = data.interests.length ? data.interests.join(' • ') : 'Exploration';

  container.innerHTML = `
    <div class="trip-title-area">
      <h2>✈️ ${data.destination} Custom Experience</h2>
      <div class="trip-subtitle">${data.startLoc} ➔ ${data.destination} • ${data.totalDays} Days (${data.depDateVal} to ${data.retDateVal})</div>
    </div>
    <div class="summary-stats">
      <div class="stat-box">
        <div class="stat-val">${data.curr}${data.budget}</div>
        <div class="stat-lbl">Total Budget</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${data.travelers} ${data.travelers > 1 ? 'Travelers' : 'Solo'}</div>
        <div class="stat-lbl">Group Size</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${data.style}</div>
        <div class="stat-lbl">Travel Style</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${data.totalDays} Days</div>
        <div class="stat-lbl">Duration</div>
      </div>
    </div>
  `;
}

// 2. Budget Management Agent
function renderBudgetSummary(data) {
  const b = data.budget;
  const c = data.curr;

  // Breakdown percentages based on style
  let hotelPct = 0.35, transPct = 0.25, foodPct = 0.20, actPct = 0.10, shopPct = 0.05, emergPct = 0.05;
  if (data.style === 'Luxury') { hotelPct = 0.45; foodPct = 0.25; transPct = 0.15; }
  else if (data.style === 'Backpacking') { hotelPct = 0.25; transPct = 0.20; foodPct = 0.30; actPct = 0.15; }

  const accom = Math.round(b * hotelPct);
  const trans = Math.round(b * transPct);
  const food = Math.round(b * foodPct);
  const activities = Math.round(b * actPct);
  const shopping = Math.round(b * shopPct);
  const emergency = Math.round(b * emergPct);
  const totalCalc = accom + trans + food + activities + shopping + emergency;

  const container = document.getElementById('budgetGrid');
  container.innerHTML = `
    <div class="budget-card">
      <div class="budget-icon bg-purple">🏨</div>
      <div class="budget-info">
        <h4>Accommodation</h4>
        <p>${c}${accom} <span style="font-size:0.75rem; color:var(--text-muted);">(${Math.round(hotelPct*100)}%)</span></p>
      </div>
    </div>
    <div class="budget-card">
      <div class="budget-icon bg-blue">✈️</div>
      <div class="budget-info">
        <h4>Transportation</h4>
        <p>${c}${trans} <span style="font-size:0.75rem; color:var(--text-muted);">(${Math.round(transPct*100)}%)</span></p>
      </div>
    </div>
    <div class="budget-card">
      <div class="budget-icon bg-amber">🍕</div>
      <div class="budget-info">
        <h4>Food & Dining</h4>
        <p>${c}${food} <span style="font-size:0.75rem; color:var(--text-muted);">(${Math.round(foodPct*100)}%)</span></p>
      </div>
    </div>
    <div class="budget-card">
      <div class="budget-icon bg-emerald">🎟️</div>
      <div class="budget-info">
        <h4>Activities & Entry</h4>
        <p>${c}${activities} <span style="font-size:0.75rem; color:var(--text-muted);">(${Math.round(actPct*100)}%)</span></p>
      </div>
    </div>
    <div class="budget-card">
      <div class="budget-icon bg-pink">🛍️</div>
      <div class="budget-info">
        <h4>Shopping & Souvenirs</h4>
        <p>${c}${shopping} <span style="font-size:0.75rem; color:var(--text-muted);">(${Math.round(shopPct*100)}%)</span></p>
      </div>
    </div>
    <div class="budget-card">
      <div class="budget-icon bg-cyan">🛡️</div>
      <div class="budget-info">
        <h4>Emergency Buffer</h4>
        <p>${c}${emergency} <span style="font-size:0.75rem; color:var(--text-muted);">(${Math.round(emergPct*100)}%)</span></p>
      </div>
    </div>
  `;

  document.getElementById('budgetTipsBox').innerHTML = `
    <h4>💡 Money-Saving Advice from Budget Management Agent</h4>
    <ul style="margin-left: 1.25rem; line-height: 1.6;">
      <li><strong>City Transit Pass:</strong> Purchase a multi-day subway/transit card for ${data.destination} to save up to 40% on local rides compared to single tickets.</li>
      <li><strong>Attraction Combination Tickets:</strong> Book entry tickets online in advance for major sights to skip queues and receive early-bird bundle discounts.</li>
      <li><strong>Meal Optimization:</strong> Enjoy heavy lunches at local bistros/taverns where lunch sets are typically 30-50% cheaper than dinner menus.</li>
      <li><strong>Emergency Cushion:</strong> We set aside a 5% buffer (${c}${emergency}) to cover unexpected taxis, SIM cards, or emergency needs.</li>
    </ul>
  `;
}

// 3. Hotel Recommendation Agent (3-5 Options)
function renderHotelRecommendations(data) {
  const c = data.curr;
  const d = data.destination;

  const hotels = [
    {
      name: `Grand Central ${d} Boutique Hotel`,
      rating: '⭐ 4.8 / 5',
      price: `${c}160 - ${c}240 / night`,
      badge: 'Top Pick for Location',
      reason: 'Located in the heart of downtown, within 5 mins walk to top sights and transit stations.',
      pros: ['Prime central location', 'Includes complimentary breakfast', 'Soundproofed luxury rooms'],
      cons: ['Slightly smaller room sizes', 'Book 2+ weeks ahead']
    },
    {
      name: `${d} Grand Palace & Spa Resort`,
      rating: '⭐ 4.9 / 5',
      price: `${c}320 - ${c}480 / night`,
      badge: 'Luxury Pick',
      reason: '5-star luxury experience featuring panoramic city/mountain views, rooftop pool, and fine dining.',
      pros: ['Full service spa & pool', 'Spacious suite rooms', 'Exceptional concierge service'],
      cons: ['Higher price tag', '15 min drive from central station']
    },
    {
      name: `The Eco Heritage Inn - ${d}`,
      rating: '⭐ 4.6 / 5',
      price: `${c}90 - ${c}140 / night`,
      badge: 'Best Value & Charm',
      reason: 'Charming boutique property with local architectural touches and eco-friendly amenities.',
      pros: ['High user satisfaction', 'Quiet courtyard garden', 'Great craft breakfast'],
      cons: ['No elevator (3 floors)', 'Limited parking']
    },
    {
      name: `Transit Hub Stay & Suites`,
      rating: '⭐ 4.5 / 5',
      price: `${c}75 - ${c}110 / night`,
      badge: 'Budget & Family Choice',
      reason: 'Clean, modern suites adjacent to main rail and express bus terminals.',
      pros: ['Super convenient transit access', 'Family rooms with kitchenettes', '24/7 check-in'],
      cons: ['Basic amenities', 'Commercial district vibes']
    }
  ];

  const container = document.getElementById('hotelsGrid');
  container.innerHTML = hotels.map(h => `
    <div class="hotel-card">
      <div>
        <div class="hotel-header">
          <div class="hotel-name">${h.name}</div>
          <span class="hotel-badge">${h.badge}</span>
        </div>
        <div class="hotel-price">${h.price} • ${h.rating}</div>
        <div class="hotel-reason">" ${h.reason} "</div>
      </div>
      <div class="hotel-pros-cons">
        <div>
          <strong style="color:var(--text-main); font-size:0.78rem;">PROS:</strong>
          <ul class="pro-list">
            ${h.pros.map(p => `<li>✓ ${p}</li>`).join('')}
          </ul>
        </div>
        <div>
          <strong style="color:var(--text-main); font-size:0.78rem;">CONS:</strong>
          <ul class="con-list">
            ${h.cons.map(cn => `<li>✗ ${cn}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  `).join('');
}

// 4. Transportation Agent
function renderTransportationPlan(data) {
  const c = data.curr;
  const transportOptions = [
    { mode: '✈️ Express Rail / Flight', cost: `${c}250 - ${c}500`, time: 'Fastest (2-4 hrs)', adv: 'Direct, highly reliable, comfortable', disadv: 'Higher cost, security checks', status: 'Recommended for Intercity', rec: true },
    { mode: '🚇 Metro & Public Transit', cost: `${c}15 - ${c}30 / day`, time: '15-30 mins per spot', adv: 'Ultra low cost, avoids traffic jams', disadv: 'Crowded during peak hours', status: 'Top City Pick', rec: true },
    { mode: '🚕 Taxi / Rideshare (Uber)', cost: `${c}40 - ${c}80 / day`, time: 'Direct door-to-door', adv: 'Maximum convenience & luggage storage', disadv: 'Subject to rush hour traffic jams', status: 'Convenient Pick', rec: false },
    { mode: '🚗 Rental Car / Self-Drive', cost: `${c}60 - ${c}120 / day`, time: 'Flexible', adv: 'Full flexibility for countryside trips', disadv: 'Parking fees & city traffic stress', status: 'Optional', rec: false },
    { mode: '🚶 Walking & Scenic Routes', cost: 'Free', time: 'Leisurely', adv: 'Best way to discover hidden alleys & cafes', disadv: 'Weather dependent, tiring over 10km', status: 'Essential', rec: true }
  ];

  const container = document.getElementById('transportTableBody');
  container.innerHTML = transportOptions.map(t => `
    <tr>
      <td style="font-weight:700; color:#fff;">
        ${t.mode}
        ${t.rec ? `<span class="recommended-pill">Recommended</span>` : ''}
      </td>
      <td>${t.cost}</td>
      <td>${t.time}</td>
      <td style="color:#86efac;">${t.adv}</td>
      <td style="color:#fca5a5;">${t.disadv}</td>
      <td><span style="background:rgba(255,255,255,0.06); padding:0.2rem 0.5rem; border-radius:6px;">${t.status}</span></td>
    </tr>
  `).join('');
}

// 5. Route-Optimized Daily Itinerary Generator
function renderDailyItinerary(data) {
  const d = data.destination;
  const days = data.totalDays;
  const c = data.curr;

  const dayTabsContainer = document.getElementById('dayTabsContainer');
  const dayTimelineContainer = document.getElementById('dayTimelineContainer');

  let tabsHTML = '';
  for (let i = 1; i <= days; i++) {
    tabsHTML += `<div class="day-tab ${i === 1 ? 'active' : ''}" onclick="switchDayTab(${i})">Day ${i}</div>`;
  }
  dayTabsContainer.innerHTML = tabsHTML;

  // Pre-generate day itinerary schedules
  const itineraryTemplates = [
    {
      theme: 'Arrival, Iconic Landmarks & Welcome Feast',
      morning: { title: 'Arrival & Hotel Check-in', desc: `Arrive in ${d}, drop off luggage at hotel, grab breakfast at a nearby bistro.`, duration: '2.5 hrs', travel: '30 min taxi/train', meal: 'Welcome Cafe Breakfast', cost: `${c}25` },
      afternoon: { title: 'Historical Core & City Orientation', desc: `Guided walking tour around the historic city square and main architectural monument.`, duration: '3.5 hrs', travel: '15 min metro', meal: 'Traditional Local Lunch', cost: `${c}40` },
      evening: { title: 'Sunset Views & Scenic Welcome Dinner', desc: `Visit top observation tower or waterfront boulevard followed by a 3-course dinner.`, duration: '3 hrs', travel: '10 min walk', meal: 'Rooftop Fine Dining', cost: `${c}75` }
    },
    {
      theme: 'Cultural Treasures & Local Markets',
      morning: { title: 'Famous Museum & Art Galleries', desc: 'Explore world-renowned art gallery and historic collections with skip-the-line ticket.', duration: '3 hrs', travel: '20 min metro', meal: 'Museum Garden Cafe', cost: `${c}35` },
      afternoon: { title: 'Old Quarter & Artisan Market', desc: 'Stroll through cobbled alleys, artisan boutiques, craft shops, and street markets.', duration: '3 hrs', travel: '10 min walk', meal: 'Market Street Food Tour', cost: `${c}30` },
      evening: { title: 'Night Market & Cultural Show', desc: 'Experience local music or performing arts show accompanied by evening tapas/food tasting.', duration: '2.5 hrs', travel: '15 min cab', meal: 'Authentic Local Tavern', cost: `${c}60` }
    },
    {
      theme: 'Nature Escape & Panoramic Excursion',
      morning: { title: 'Scenic Park / Botanic Gardens / Mountain View', desc: 'Morning nature trail, cable car ride or lakeside stroll with fresh morning air.', duration: '3.5 hrs', travel: '40 min train/bus', meal: 'Lakeside Picnic / Bakery', cost: `${c}30` },
      afternoon: { title: 'Historic Castle or Coastal Promenade', desc: 'Visit historic fortress or scenic cliffside outlook with photography stops.', duration: '3 hrs', travel: '20 min walk', meal: 'Seafood / Regional Specialty', cost: `${c}45` },
      evening: { title: 'Leisurely Shopping & Sunset Lounge', desc: 'Relaxed evening shopping for souvenirs followed by craft drinks at a cozy bar.', duration: '2.5 hrs', travel: '15 min metro', meal: 'Boutique Bistro', cost: `${c}55` }
    },
    {
      theme: 'Culinary Masterclass & Hidden Gems',
      morning: { title: 'Local Cooking Class or Food Tasting Tour', desc: 'Hands-on cooking class with local chef learning traditional recipes.', duration: '3 hrs', travel: '15 min walk', meal: 'Self-cooked Gourmet Lunch', cost: `${c}65` },
      afternoon: { title: 'Hidden Alleyways & Vintage District', desc: 'Discover hidden courtyard cafes, antique shops, and street art murals.', duration: '3 hrs', travel: '10 min metro', meal: 'Artisan Coffee & Pastries', cost: `${c}20` },
      evening: { title: 'Atmospheric Evening Cruise or Starlight Walk', desc: 'Evening boat cruise along the river/coast with music and romantic vistas.', duration: '2.5 hrs', travel: '15 min taxi', meal: 'Riverfront Dinner', cost: `${c}70` }
    }
  ];

  window.currentItineraryDays = [];
  for (let i = 1; i <= days; i++) {
    const template = itineraryTemplates[(i - 1) % itineraryTemplates.length];
    window.currentItineraryDays.push({ dayNum: i, template });
  }

  switchDayTab(1);
}

function switchDayTab(dayNum) {
  document.querySelectorAll('.day-tab').forEach((tab, idx) => {
    tab.classList.toggle('active', (idx + 1) === dayNum);
  });

  const dayData = window.currentItineraryDays.find(d => d.dayNum === dayNum);
  if (!dayData) return;

  const t = dayData.template;
  const container = document.getElementById('dayTimelineContainer');
  container.innerHTML = `
    <h4 style="color:#a5b4fc; margin-bottom:0.75rem;">Day ${dayNum}: ${t.theme}</h4>
    
    <!-- Morning -->
    <div class="timeline-slot slot-morning">
      <div class="slot-header">
        <div class="slot-title">🌅 Morning (08:30 - 12:00) — ${t.morning.title}</div>
        <div class="slot-cost">Est. Cost: ${t.morning.cost}</div>
      </div>
      <p style="color:var(--text-main); margin-bottom:0.75rem;">${t.morning.desc}</p>
      <div class="slot-details">
        <div class="detail-item"><span class="detail-lbl">⏱️ Duration:</span> ${t.morning.duration}</div>
        <div class="detail-item"><span class="detail-lbl">🚗 Route / Travel:</span> ${t.morning.travel}</div>
        <div class="detail-item"><span class="detail-lbl">🍽️ Meal Suggestion:</span> ${t.morning.meal}</div>
      </div>
    </div>

    <!-- Afternoon -->
    <div class="timeline-slot slot-afternoon">
      <div class="slot-header">
        <div class="slot-title">☀️ Afternoon (12:30 - 17:00) — ${t.afternoon.title}</div>
        <div class="slot-cost">Est. Cost: ${t.afternoon.cost}</div>
      </div>
      <p style="color:var(--text-main); margin-bottom:0.75rem;">${t.afternoon.desc}</p>
      <div class="slot-details">
        <div class="detail-item"><span class="detail-lbl">⏱️ Duration:</span> ${t.afternoon.duration}</div>
        <div class="detail-item"><span class="detail-lbl">🚗 Route / Travel:</span> ${t.afternoon.travel}</div>
        <div class="detail-item"><span class="detail-lbl">🍽️ Meal Suggestion:</span> ${t.afternoon.meal}</div>
      </div>
    </div>

    <!-- Evening -->
    <div class="timeline-slot slot-evening">
      <div class="slot-header">
        <div class="slot-title">🌙 Evening (17:30 - 21:30) — ${t.evening.title}</div>
        <div class="slot-cost">Est. Cost: ${t.evening.cost}</div>
      </div>
      <p style="color:var(--text-main); margin-bottom:0.75rem;">${t.evening.desc}</p>
      <div class="slot-details">
        <div class="detail-item"><span class="detail-lbl">⏱️ Duration:</span> ${t.evening.duration}</div>
        <div class="detail-item"><span class="detail-lbl">🚗 Route / Travel:</span> ${t.evening.travel}</div>
        <div class="detail-item"><span class="detail-lbl">🍽️ Meal Suggestion:</span> ${t.evening.meal}</div>
      </div>
    </div>
  `;
}

// 6. Weather & Packing Checklist Agent
function renderWeatherAndPacking(data) {
  const d = data.destination;
  
  document.getElementById('weatherContent').innerHTML = `
    <div style="background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.2); padding:1rem; border-radius:12px; margin-bottom:1rem;">
      <h4 style="color:#fff; margin-bottom:0.4rem;">🌤️ Climate Forecast for ${d}</h4>
      <p>Expect pleasant, moderate temperatures averaging <strong>21°C - 26°C (70°F - 79°F)</strong> with occasional light breeze.</p>
    </div>
    <ul style="line-height:1.7; list-style-type: square; margin-left: 1.2rem;">
      <li><strong>Suitable Clothing:</strong> Breathable cotton/linen wear for daytime walking; lightweight jacket or cardigan for cooler evenings.</li>
      <li><strong>Rain Precautions:</strong> Carry a compact travel umbrella or lightweight rain poncho (15% chance of afternoon showers).</li>
      <li><strong>Outdoor Peak Hours:</strong> Visit open-air gardens and vistas between 08:30 AM - 11:00 AM for optimal lighting and lower heat.</li>
      <li><strong>Indoor Alternatives:</strong> In case of heavy rain, switch to museum passes, covered shopping arcades, or indoor food markets.</li>
    </ul>
  `;

  const checklistItems = [
    { text: 'Passport, Visa documents & Copies', checked: true },
    { text: 'Travel Insurance Card & Policy Details', checked: true },
    { text: 'Credit Cards & Local Currency Cash', checked: true },
    { text: 'Universal Power Adapter & Portable Power Bank', checked: false },
    { text: 'Comfortable Walking Shoes (Broken-in)', checked: true },
    { text: 'Weather Appropriate Jacket & Umbrella', checked: false },
    { text: 'Prescription Medicines & Basic First-Aid Kit', checked: false },
    { text: 'Sunscreen, Sunglasses & Lip Balm', checked: false },
    { text: 'Reusable Water Bottle & Tote Bag', checked: false }
  ];

  const checklistContainer = document.getElementById('packingChecklist');
  checklistContainer.innerHTML = checklistItems.map((item, idx) => `
    <li class="checklist-item ${item.checked ? 'checked' : ''}">
      <input type="checkbox" id="chk_${idx}" ${item.checked ? 'checked' : ''} onchange="toggleChecklist(${idx})">
      <span>${item.text}</span>
    </li>
  `).join('');
}

function toggleChecklist(idx) {
  const item = document.querySelectorAll('.checklist-item')[idx];
  const chk = document.getElementById(`chk_${idx}`);
  if (chk.checked) item.classList.add('checked');
  else item.classList.remove('checked');
}

// 7. Local Recommendation Agent
function renderLocalRecommendations(data) {
  const d = data.destination;
  const recs = [
    { cat: '🍽️ Top Dining', name: `Le Gourmet ${d}`, desc: 'Renowned for authentic local multi-course menus using fresh regional farm produce.' },
    { cat: '🍢 Street Food Market', name: `The Central Night Bazaar`, desc: 'Must-try local snacks, sizzling grilled skewers, fresh pastries, and craft beverages.' },
    { cat: '☕ Hidden Gem Cafe', name: `The Secret Garden Courtyard`, desc: 'Tucked away in a quiet alley, serving single-origin artisan coffee & artisanal cakes.' },
    { cat: '🛍️ Shopping Arcade', name: `Heritage Craft Plaza`, desc: 'Best place to pick up handmade souvenirs, local spices, ceramics, and textiles.' },
    { cat: '🍸 Nightlife / Lounge', name: `Skyline Observatory Lounge`, desc: 'Enjoy signature cocktails while taking in breathtaking 360-degree night view of ${d}.' },
    { cat: '🎁 Authentic Souvenir', name: `Artisanal Craft Keepsakes`, desc: 'Locally crafted items, specialty tea/coffee blends, and handmade leather goods.' }
  ];

  const container = document.getElementById('localRecsGrid');
  container.innerHTML = recs.map(r => `
    <div class="rec-card">
      <div class="rec-cat">${r.cat}</div>
      <div class="rec-name">${r.name}</div>
      <div class="rec-desc">${r.desc}</div>
    </div>
  `).join('');
}

// 8. Travel Tips & Safety Agent
function renderSafetyAdvice(data) {
  const d = data.destination;
  const container = document.getElementById('safetyAdviceContent');

  container.innerHTML = `
    <div style="background:var(--bg-secondary); border:1px solid var(--border-color); padding:1.2rem; border-radius:12px;">
      <h4 style="color:var(--accent-primary); margin-bottom:0.5rem;">🛡️ Safety & Awareness</h4>
      <p style="font-size:0.88rem; color:var(--text-muted);">Stay aware of belongings in crowded markets and metro stations. Keep digital backups of passport and emergency IDs on your phone.</p>
    </div>
    <div style="background:var(--bg-secondary); border:1px solid var(--border-color); padding:1.2rem; border-radius:12px;">
      <h4 style="color:var(--accent-emerald); margin-bottom:0.5rem;">🚨 Emergency Contacts</h4>
      <p style="font-size:0.88rem; color:var(--text-muted);">General Emergency: <strong>112 / 911</strong><br>Tourist Police Helpline: <strong>+1-800-TOURIST</strong><br>Embassy Assistance available in central district.</p>
    </div>
    <div style="background:var(--bg-secondary); border:1px solid var(--border-color); padding:1.2rem; border-radius:12px;">
      <h4 style="color:var(--accent-amber); margin-bottom:0.5rem;">💳 Currency & Payments</h4>
      <p style="font-size:0.88rem; color:var(--text-muted);">Major credit cards accepted widely. Carry small cash (${data.curr}20-50) for local street vendors and small tips.</p>
    </div>
    <div style="background:var(--bg-secondary); border:1px solid var(--border-color); padding:1.2rem; border-radius:12px;">
      <h4 style="color:var(--accent-cyan); margin-bottom:0.5rem;">📱 Apps & Connectivity</h4>
      <p style="font-size:0.88rem; color:var(--text-muted);">Download Google Maps (offline area), Google Translate, and local city metro app. Purchase eSIM or local airport SIM for 5G data.</p>
    </div>
    <div style="background:var(--bg-secondary); border:1px solid var(--border-color); padding:1.2rem; border-radius:12px;">
      <h4 style="color:var(--accent-pink); margin-bottom:0.5rem;">🙏 Local Etiquette</h4>
      <p style="font-size:0.88rem; color:var(--text-muted);">Greet locals with friendly 'Hello' / 'Thank you' in local language. Remove shoes when entering sacred places or homes.</p>
    </div>
  `;
}

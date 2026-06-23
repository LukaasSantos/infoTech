// Configuration for WordPress Headless CMS Integration
const CMS_CONFIG = {
  // Toggle this to true and configure the URL below to connect to a live WordPress website
  useLiveWordPress: false,
  wordpressBaseUrl: 'https://exemplo.com/wp-json/wp/v2',
  
  // Local Mock fallback
  localMockUrl: './wp-data.json'
};

// Global State
let productsData = [];
let servicesData = [];

// Heroicons mapping for services
const ICON_MAP = {
  'cpu': `<svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>`,
  'device-mobile': `<svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>`,
  'lightning-bolt': `<svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`,
  'desktop-computer': `<svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>`,
  'database': `<svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>`
};

// Generic Fetcher
async function fetchCMSData() {
  try {
    const url = CMS_CONFIG.useLiveWordPress 
      ? CMS_CONFIG.wordpressBaseUrl 
      : CMS_CONFIG.localMockUrl;
      
    const response = await fetch(url);
    if (!response.ok) throw new Error('Falha ao obter dados do CMS.');
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erro na integração do CMS WordPress:', error);
    // Return empty placeholders if everything fails
    return { services: [], products: [] };
  }
}

// Render Services on Home Page
function renderServices(services) {
  const container = document.getElementById('services-container');
  if (!container) return;
  
  container.innerHTML = '';
  
  services.forEach((service, index) => {
    const iconKey = service.acf?.icon || 'cpu';
    const iconHtml = ICON_MAP[iconKey] || ICON_MAP['cpu'];
    const title = service.title?.rendered || '';
    const description = service.acf?.description || '';
    const highlights = service.acf?.highlights || [];
    
    const highlightsHtml = highlights.map(hl => `
      <li class="flex items-center text-sm text-gray-400">
        <svg class="w-4 h-4 text-emerald-500 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
        </svg>
        ${hl}
      </li>
    `).join('');

    const card = document.createElement('div');
    card.className = 'glass-card p-8 rounded-2xl transition-all duration-300 transform hover:-translate-y-1';
    card.setAttribute('data-aos', 'fade-up');
    card.setAttribute('data-aos-delay', `${index * 100}`);
    
    card.innerHTML = `
      <div class="w-16 h-16 bg-blue-900/20 border border-blue-500/20 rounded-2xl flex items-center justify-center mb-6">
        ${iconHtml}
      </div>
      <h3 class="text-xl font-bold mb-3 text-white">${title}</h3>
      <p class="text-gray-400 text-sm mb-6 leading-relaxed">${description}</p>
      <ul class="space-y-2 border-t border-gray-800/60 pt-4">
        ${highlightsHtml}
      </ul>
    `;
    
    container.appendChild(card);
  });
}

// Render Products on Catalog Page
function renderProducts(products) {
  const container = document.getElementById('catalog-grid');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (products.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-12 text-gray-500">
        Nenhum produto encontrado com os filtros selecionados.
      </div>
    `;
    return;
  }
  
  products.forEach((product) => {
    const title = product.title?.rendered || '';
    const price = parseFloat(product.acf?.price || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    const category = product.acf?.category || '';
    const badge = product.acf?.badge || '';
    const description = product.acf?.description || '';
    const specs = product.acf?.specs || '';
    
    const card = document.createElement('div');
    card.className = 'glass-card rounded-2xl overflow-hidden transition-all duration-300 group flex flex-col h-full';
    
    card.innerHTML = `
      <!-- Green Grid Placeholder for Image -->
      <div class="green-grid-placeholder h-48 w-full flex items-center justify-center relative border-b border-gray-800/60">
        ${badge ? `<span class="absolute top-4 left-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">${badge}</span>` : ''}
        <span class="absolute top-4 right-4 bg-gray-900/80 text-gray-400 text-xs px-2.5 py-1 rounded-md border border-gray-800">${category}</span>
        
        <!-- Subtle Tech Line Pattern & Logo Icon -->
        <div class="opacity-20 group-hover:opacity-40 transition-opacity duration-300">
          <svg class="w-16 h-16 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
          </svg>
        </div>
      </div>
      
      <!-- Card Details -->
      <div class="p-6 flex flex-col flex-grow">
        <h3 class="text-lg font-bold text-white mb-2 line-clamp-1 group-hover:text-blue-400 transition-colors duration-300">${title}</h3>
        <p class="text-sm text-gray-400 mb-4 line-clamp-2 leading-relaxed flex-grow">${description}</p>
        
        <div class="flex items-end justify-between mt-auto pt-4 border-t border-gray-800/60">
          <div>
            <span class="text-xs text-gray-500 block">Preço de tabela</span>
            <span class="text-2xl font-extrabold text-white text-glow">R$ ${price}</span>
          </div>
          <button 
            onclick="openQuoteModal('${title}', 'R$ ${price}', '${specs}')"
            class="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white p-2.5 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
            </svg>
          </button>
        </div>
      </div>
    `;
    
    container.appendChild(card);
  });
}

// Filtering system for the Catalog Page
function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const categoryFilters = document.querySelectorAll('.cat-filter');
  
  if (!searchInput && categoryFilters.length === 0) return;
  
  let currentCategory = 'todos';
  let searchQuery = '';
  
  const applyFilters = () => {
    let filtered = productsData;
    
    if (currentCategory !== 'todos') {
      filtered = filtered.filter(p => p.acf?.category.toLowerCase() === currentCategory.toLowerCase());
    }
    
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.title?.rendered.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.acf?.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    renderProducts(filtered);
  };
  
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      applyFilters();
    });
  }
  
  categoryFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      categoryFilters.forEach(b => b.classList.remove('bg-blue-600', 'text-white'));
      categoryFilters.forEach(b => b.classList.add('bg-gray-800/40', 'text-gray-400'));
      
      btn.classList.remove('bg-gray-800/40', 'text-gray-400');
      btn.classList.add('bg-blue-600', 'text-white');
      
      currentCategory = btn.dataset.category;
      applyFilters();
    });
  });
}

// Modal handling
window.openQuoteModal = function(name, price, specs) {
  const modal = document.getElementById('quote-modal');
  const mTitle = document.getElementById('modal-product-title');
  const mPrice = document.getElementById('modal-product-price');
  const mSpecs = document.getElementById('modal-product-specs');
  const btnWhatsApp = document.getElementById('modal-whatsapp-btn');
  
  if (!modal) return;
  
  mTitle.textContent = name;
  mPrice.textContent = price;
  mSpecs.textContent = specs || 'Nenhuma especificação disponível.';
  
  // Customize WhatsApp text
  const wpText = encodeURIComponent(`Olá infoTech! Vi o produto "${name}" por ${price} no catálogo e gostaria de verificar a disponibilidade e formas de pagamento.`);
  btnWhatsApp.href = `https://wa.me/5511999999999?text=${wpText}`; // Replace with actual WhatsApp number in production
  
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
};

window.closeQuoteModal = function() {
  const modal = document.getElementById('quote-modal');
  if (!modal) return;
  modal.classList.remove('flex');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
};

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  // Show standard loading states
  const loader = document.getElementById('cms-loader');
  
  const cmsData = await fetchCMSData();
  
  productsData = cmsData.products || [];
  servicesData = cmsData.services || [];
  
  if (loader) {
    loader.classList.add('hidden');
  }
  
  // Render based on current page
  renderServices(servicesData);
  renderProducts(productsData);
  
  // Setup filters if on Catalog page
  setupFilters();
  
  // Initialize AOS if available
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50
    });
  }
});

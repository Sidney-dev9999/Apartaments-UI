let isMenuOpen = false;
let currentApartmentData = null;

let apartmentsData = {
    1: {
        id: 1,
        title: "Апартамент №1",
        owner: "Государство",
        price: 80000000,
        garageSlots: 6,
        available: true,
        description: "Компактный апартамент в центре города"
    },
    2: {
        id: 2,
        title: "Апартамент №2", 
        owner: "Государство",
        price: 80000000,
        garageSlots: 6,
        available: true,
        description: "Просторный апартамент с видом на город"
    },
    3: {
        id: 3,
        title: "Апартамент №3",
        owner: "Государство", 
        price: 80000000,
        garageSlots: 6,
        available: true,
        description: "Роскошный пентхаус с террасой"
    }
};

document.addEventListener('DOMContentLoaded', function() {
    console.log('Меню апартаментов загружено');
    
    const menu = document.getElementById('apartment-menu');
    if (menu) {
        menu.classList.add('hidden');
    }
    
    setupEventListeners();

    setTimeout(() => {
        try { openMenu(); } catch (e) { console.log(e); }
    }, 50);
});

function setupEventListeners() {
    const menu = document.getElementById('apartment-menu');
    if (menu) {
        menu.addEventListener('click', function(e) {
            if (e.target === menu) {
                closeMenu();
            }
        });
    }
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isMenuOpen) {
            closeMenu();
        }
    });
    
    const apartmentCards = document.querySelectorAll('.apartment-card');
    apartmentCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.classList.contains('buy-btn')) {
                const apartmentId = parseInt(card.dataset.apartment);
                selectApartment(apartmentId);
            }
        });
    });
}

function openMenu() {
    const menu = document.getElementById('apartment-menu');
    if (menu) {
        menu.classList.remove('hidden');
        isMenuOpen = true;
        
        mp.events.callRemote('apartment:getData');
        
        setTimeout(() => {
            menu.style.opacity = '1';
        }, 10);
        
        console.log('Меню апартаментов открыто');
    }
}

function closeMenu() {
    const menu = document.getElementById('apartment-menu');
    if (menu) {
        menu.classList.add('hidden');
        isMenuOpen = false;
        
        if (typeof mp !== 'undefined' && mp.events) {
            mp.events.call('apartment:closeFromBrowser');
        }
        
        console.log('Меню апартаментов закрыто');
    }
}

function selectApartment(apartmentId) {
    const card = document.querySelector(`[data-apartment="${apartmentId}"]`);
    if (card) {
        document.querySelectorAll('.apartment-card').forEach(c => {
            c.classList.remove('selected');
        });
        
        card.classList.add('selected');
        
        currentApartmentData = apartmentsData[apartmentId];
        console.log('Выбран апартамент:', currentApartmentData);
    }
}

function buySelectedApartment() {
    if (!currentApartmentData) {
        showNotification('Сначала выберите апартамент', 'error');
        return;
    }
    buyApartment(currentApartmentData.id);
}

function buyApartment(apartmentId) {
    const apartment = apartmentsData[apartmentId];
    if (!apartment || !apartment.available) {
        showNotification('Этот апартамент недоступен для покупки', 'error');
        return;
    }
    
    const confirmed = confirm(
        `Вы уверены, что хотите купить "${apartment.title}"?\n\n` +
        `Цена: $${apartment.price.toLocaleString()}\n` +
        `Гаражные места: ${apartment.garageSlots}`
    );
    
    if (confirmed) {
        const card = document.querySelector(`[data-apartment="${apartmentId}"]`);
        if (card) {
            card.classList.add('loading');
        }
        
        if (typeof mp !== 'undefined' && mp.events) {
            mp.events.call('apartment:buyFromBrowser', apartmentId);
        }
        
        console.log('Покупка апартамента:', apartmentId);
    }
}

function updateApartmentData() {
    Object.values(apartmentsData).forEach(apartment => {
        const card = document.querySelector(`[data-apartment="${apartment.id}"]`);
        if (card) {
            const ownerElement = card.querySelector('.detail-value');
            if (ownerElement) {
                ownerElement.textContent = apartment.owner || "Государство";
            }
            
            const priceElement = card.querySelector('.detail-value.price');
            if (priceElement) {
                priceElement.textContent = `$${apartment.price.toLocaleString()}`;
            }
            
            const garageElements = card.querySelectorAll('.detail-value');
            if (garageElements.length >= 3) {
                garageElements[2].textContent = apartment.garageSlots;
            }
            
            const buyBtn = card.querySelector('.buy-btn');
            if (buyBtn) {
                if (apartment.available) {
                    buyBtn.textContent = 'Купить';
                    buyBtn.disabled = false;
                    buyBtn.onclick = () => buyApartment(apartment.id);
                } else {
                    buyBtn.textContent = 'Уже куплено';
                    buyBtn.disabled = true;
                    buyBtn.onclick = null;
                }
            }
        }
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4d7bff' : type === 'error' ? '#ff4757' : '#645fff'};
        color: white;
        padding: 12px 20px;
        border-radius: 0.4rem;
        font-size: 14px;
        font-weight: 500;
        z-index: 10000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function formatPrice(price) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0
    }).format(price);
}

function getApartmentData(apartmentId) {
    return apartmentsData[apartmentId] || null;
}

function isApartmentAvailable(apartmentId) {
    const apartment = apartmentsData[apartmentId];
    return apartment ? apartment.available : false;
}

if (typeof window !== 'undefined') {
    window.apartmentMenu = {
        openMenu,
        closeMenu,
        buyApartment,
        getApartmentData,
        isApartmentAvailable,
        showNotification
    };
}

if (typeof mp !== 'undefined' && mp.events) {
    mp.events.add('apartment:openMenu', () => {
        openMenu();
    });
    
    mp.events.add('apartment:closeMenu', () => {
        closeMenu();
    });
    
    mp.events.add('apartment:updateData', (data) => {
        if (data && typeof data === 'object') {
            apartmentsData = data;
            updateApartmentData();
        }
    });
    
    mp.events.add('apartment:buyResult', (success, message) => {
        document.querySelectorAll('.apartment-card.loading').forEach(card => {
            card.classList.remove('loading');
        });
        
        if (success) {
            showNotification(message || 'Апартамент успешно куплен!', 'success');
            
            const apartmentId = message.match(/апартамент[а]?\s*№?(\d+)/i);
            if (apartmentId) {
                const card = document.querySelector(`[data-apartment="${apartmentId[1]}"]`);
                if (card) {
                    card.classList.add('success');
                    const buyBtn = card.querySelector('.buy-btn');
                    if (buyBtn) {
                        buyBtn.textContent = 'Уже куплено';
                        buyBtn.disabled = true;
                    }
                }
            }
        } else {
            showNotification(message || 'Ошибка при покупке апартамента', 'error');
        }
    });
}

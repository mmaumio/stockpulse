class StockCounter {
  constructor(container) {
    this.container = container;
    this.productId = container.dataset.productId;
    this.variantId = container.dataset.variantId;
    
    // Parse the new data structure
    try {
      this.stockBoxes = JSON.parse(container.dataset.stockBoxes || '[]');
      this.globalOptions = JSON.parse(container.dataset.globalOptions || '{}');
    } catch (error) {
      console.error('Error parsing stock counter data:', error);
      this.stockBoxes = [];
      this.globalOptions = {};
    }
    
    // Listen for variant changes
    document.addEventListener('variant:change', this.handleVariantChange.bind(this));
  }

  handleVariantChange(event) {
    if (!event.detail.variant) return;
    
    // Update the counter only if it's for the same product
    if (event.detail.product.id === this.productId) {
      this.container.setAttribute('data-loading', 'true');
      this.updateCounter(event.detail.variant);
    }
  }

  updateCounter(variant) {
    const quantity = variant.inventory_quantity;
    const textElement = this.container.querySelector('.stock-counter__text');
    const urgencyIndicator = this.container.querySelector('.urgency-indicator');
    
    // Find the appropriate stock box for this quantity
    let matchingBox = null;
    
    // First, try to find an exact match
    for (const box of this.stockBoxes) {
      if (box.enabled && quantity === box.stockLevel) {
        matchingBox = box;
        break;
      }
    }
    
    // If no exact match, find the closest enabled box for this quantity
    if (!matchingBox) {
      for (const box of this.stockBoxes) {
        if (box.enabled && quantity <= box.stockLevel) {
          matchingBox = box;
          break;
        }
      }
    }
    
    // Handle out of stock case
    if (quantity === 0) {
      const outOfStockBox = this.stockBoxes.find(box => box.enabled && box.stockLevel === 0);
      if (outOfStockBox) {
        matchingBox = outOfStockBox;
      }
    }
    
    if (matchingBox) {
      // Update icon
      const iconSpan = urgencyIndicator.querySelector('span');
      if (iconSpan) {
        iconSpan.textContent = matchingBox.icon;
      }
      
      // Update colors
      urgencyIndicator.style.color = matchingBox.iconColor;
      textElement.style.color = matchingBox.textColor;
      
      // Update text size
      const fontSize = matchingBox.textSize === 'small' ? '14px' : 
                      matchingBox.textSize === 'large' ? '22px' : '18px';
      textElement.style.fontSize = fontSize;
      
      // Update message
      const message = matchingBox.stockMessage.replace(/\[quantity\]/g, quantity);
      textElement.textContent = message;
      
        this.container.style.display = '';
    } else {
      this.container.style.display = 'none';
    }
    
    this.container.setAttribute('data-loading', 'false');
  }
}

// Initialize all stock counters on the page
document.addEventListener('DOMContentLoaded', () => {
  const stockCounters = document.querySelectorAll('.stock-counter');
  stockCounters.forEach(counter => new StockCounter(counter));
}); 
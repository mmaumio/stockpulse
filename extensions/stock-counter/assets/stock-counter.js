// Only define the class if it hasn't been defined yet
if (typeof window.StockCounter === 'undefined') {
  window.StockCounter = class {
    constructor(container) {
      this.container = container;
      this.productId = container.dataset.productId;
      this.variantId = container.dataset.variantId;
      this.threshold = parseInt(container.dataset.threshold || 10);
      this.templateText = container.dataset.templateText || 'Only {{variant_quantity}} remaining';
      this.outOfStockText = container.dataset.outOfStockText || 'Out of stock';
      this.animationStyle = container.dataset.animationStyle || 'none';
      
      // Apply initial animation class
      this.updateAnimationClass();
      
      // Listen for variant changes
      document.addEventListener('variant:change', this.handleVariantChange.bind(this));
    }

    updateAnimationClass() {
      // Remove any existing animation classes
      this.container.classList.remove(
        'stock-counter--bounce',
        'stock-counter--flash',
        'stock-counter--pulse',
        'stock-counter--swing',
        'stock-counter--heartBeat'
      );
      
      // Add new animation class if not 'none'
      if (this.animationStyle !== 'none') {
        this.container.classList.add(`stock-counter--${this.animationStyle}`);
      }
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
      
      if (quantity <= this.threshold) {
        if (quantity > 0) {
          textElement.textContent = this.templateText.replace('{{variant_quantity}}', quantity);
          this.container.style.display = '';
        } else {
          textElement.textContent = this.outOfStockText;
          this.container.style.display = '';
        }
      } else {
        this.container.style.display = 'none';
      }
      
      this.container.setAttribute('data-loading', 'false');
    }
  };
}

// Initialize all stock counters on the page
document.addEventListener('DOMContentLoaded', () => {
  const stockCounters = document.querySelectorAll('.stock-counter');
  stockCounters.forEach(counter => new window.StockCounter(counter));
}); 
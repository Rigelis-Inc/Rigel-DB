<template>
  <div class="container-fluid">
    <div class="parent">
      <div class="div1 card">
        <div class="card h-100">
          <div class="card-body">

            <ProductSearchComponent ref="productSearch" :customPlaceholder="customPlaceholder" @edit="editPro"
              @view="productDetails">
              <template #actions>
                <button class="btn rounded-1 btn-primary" data-bs-toggle="modal" data-bs-target="#addProduct">
                  <span style="white-space: nowrap">Add Product</span>
                </button>
              </template>
            </ProductSearchComponent>

            <!-- ADD PRODUCT MODAL -->
            <div class="modal fade custom-modal mx-auto" id="addProduct" tabindex="-1"
              aria-labelledby="exampleModalLabel" aria-hidden="true">
              <div class="modal-dialog modal-lg">
                <div class="modal-content">
                  <div class="modal-header d-flex justify-content-between">
                    <h5 class="modal-title" id="exampleModalLabel">
                      Add New Product
                    </h5>
                    <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
                  </div>
                  <div class="modal-body">
                    <AddProductForm @saved="handleProductSaved" />
                  </div>
                </div>
              </div>
            </div>

            <!-- EDIT PRODUCT MODAL -->
            <div class="modal fade" id="editProduct" tabindex="-1" aria-labelledby="editProductLabel"
              aria-hidden="true">
              <div class="modal-dialog modal-lg">
                <div class="modal-content">
                  <div class="modal-header d-flex justify-content-between">
                    <h5 class="modal-title" id="editProductLabel">
                      Edit Product
                    </h5>
                    <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
                  </div>
                  <div class="modal-body">
                    <AddProductForm :product="productSelected" @saved="handleProductSaved" />
                  </div>
                </div>
              </div>
            </div>

            <!-- VIEW PRODUCT MODAL -->
            <div class="modal fade" id="viewProduct" tabindex="-2" aria-labelledby="viewProductLabel"
              aria-hidden="true">
              <div class="modal-dialog modal-md">
                <div class="modal-content">
                  <div class="modal-header d-flex justify-content-between">
                    <h4 class="modal-title text-primary align-center" id="viewProductLabel">
                      Product Details
                    </h4>
                    <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
                  </div>
                  <div class="modal-body">
                    <dl class="row mb-0">
                      <dt class="col-5">Product Description</dt>
                      <dd class="col-7 text-capitalize">{{ productSelected.name || '—' }}</dd>

                      <dt class="col-5">Master ID</dt>
                      <dd class="col-7">{{ productSelected.id || '—' }}</dd>

                      <dt class="col-5">Active Ingredients</dt>
                      <dd class="col-7">{{ formatIngredients(productSelected.productactiveCollection) }}</dd>

                      <dt class="col-5">Base Unit</dt>
                      <dd class="col-7 text-capitalize">{{ productSelected.basiunit || '—' }}</dd>

                      <dt class="col-5">Manufacturer</dt>
                      <dd class="col-7 text-capitalize">{{ productSelected.manufacturer || '—' }}</dd>

                      <dt class="col-5">Barcode</dt>
                      <dd class="col-7">{{ productSelected.barcode || '—' }}</dd>

                      <dt class="col-5">Category</dt>
                      <dd class="col-7 text-capitalize">{{ productSelected.category || '—' }}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ProductSearchComponent from '../components/ProductSearchComponent.vue';

export default {
  components: {
    ProductSearchComponent
  },
  data() {
    return {
      customPlaceholder: "Search products...",
      productSelected: {},
    };
  },

  methods: {
    // EDIT PRODUCT FUNC.
    editPro(pro) {
      this.productSelected = pro;
      $("#editProduct").modal("show");
    },

    // VIEW PRODUCT FUNC.
    productDetails(product) {
      this.productSelected = product;
      $("#viewProduct").modal("show");
    },

    // Re-run the current search after an add/edit so the list doesn't keep
    // showing stale data (the old name/units/etc. after an edit, or a
    // missing row after an add).
    handleProductSaved() {
      const productSearch = this.$refs.productSearch;
      if (productSearch) {
        productSearch.fetchProducts();
      }
    },

    // FORMAT ACTIVE INGREDIENTS FOR DISPLAY
    formatIngredients(collection) {
      if (!Array.isArray(collection) || collection.length === 0) return '—';
      return collection
        .map((ingredient) => {
          const label = ingredient.activeIngredient ?? ingredient.name ?? '';
          const strength = ingredient.strength ?? ingredient.activeIngredientstrength ?? '';
          return strength ? `${label} (${strength})` : `${label}`;
        })
        .join(', ');
    },
  },
};
</script>
<style scoped>
.parent {
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
  margin: 1rem;
}

a:hover svg path {
  fill: hsl(264, 39%, 51%);
}

.div1 {
  grid-area: 1 / 1 / 2 / 2;
  height: 88vh;
}

.custom-icon {
  font-size: 18px;
  align-items: left;
}
</style>

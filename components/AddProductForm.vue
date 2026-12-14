<template>
  <form class="pf" @submit.prevent="submitAdded">
    <section class="pf-section">
      <h3 class="pf-section-title">Product details</h3>
      <div class="row g-3">
        <div class="col-12">
          <label for="productDescription" class="pf-label">Product description<span class="pf-required">*</span></label>
          <input type="text" id="productDescription" v-model="productDescription" name="productDescription"
            placeholder="e.g. Amoxicillin 500mg Capsules (100's)" class="form-control pf-input">
        </div>
        <div class="col-sm-4">
          <label for="barcode" class="pf-label">Barcode</label>
          <input type="text" id="barcode" v-model="barcode" placeholder="Scan or enter barcode"
            class="form-control pf-input">
        </div>
        <div class="col-sm-4">
          <label for="manufacturer" class="pf-label">Manufacturer</label>
          <select id="manufacturer" class="form-select pf-input" v-model="manufacturere">
            <option value="">Not specified</option>
            <option v-for="manufacturer in manufacturers" :key="manufacturer.id" :value="manufacturer.id">
              {{ manufacturer.name }}
            </option>
          </select>
        </div>
        <div class="col-sm-4">
          <label for="owner" class="pf-label">Owner</label>
          <select id="owner" class="form-select pf-input" v-model="ownerr">
            <option value="">Not specified</option>
            <option v-for="owner in owners" :key="owner.id" :value="owner.id">
              {{ owner.name }}
            </option>
          </select>
        </div>
      </div>
    </section>

    <section class="pf-section">
      <div class="pf-subgroup">
        <h3 class="pf-section-title">Active ingredients</h3>
        <div class="pf-builder">
          <select class="form-select pf-input" v-model="activeIngredient">
            <option value="">Select active ingredient</option>
            <option v-for="ingredient in activeIngredients" :key="ingredient.id" :value="ingredient.id">
              {{ ingredient.name }}
            </option>
          </select>
          <input type="text" v-model="activeIngredientstrength" placeholder="Strength"
            class="form-control pf-input pf-input-narrow">
          <button type="button" class="btn pf-btn-add" @click="addIngredient" :disabled="!activeIngredient">
            Add
          </button>
        </div>
        <small class="pf-hint">Numbers only — the unit (mg, ml, etc.) isn't stored separately.</small>

        <ul class="pf-list" v-if="additionalIngredients.length > 0">
          <li v-for="(ingredient, index) in additionalIngredients" :key="index" class="pf-list-item">
            <span>{{ getIngredientName(ingredient.activeIngredient) }}
              <span class="pf-list-meta" v-if="ingredient.activeIngredientstrength">{{ ingredient.activeIngredientstrength }}</span>
            </span>
            <button type="button" class="pf-icon-btn" @click="removeIngredient(index)" aria-label="Remove ingredient">
              <i class="bi bi-x"></i>
            </button>
          </li>
        </ul>
      </div>

      <div class="pf-divider"></div>

      <div class="pf-subgroup">
        <h3 class="pf-section-title">Classification</h3>
        <div class="pf-builder">
          <select class="form-select pf-input" v-model="classificationSelected">
            <option value="">Select classification</option>
            <option v-for="cls in classificationFiltered" :key="cls.id" :value="cls.id">
              {{ cls.name }}
            </option>
          </select>
          <button type="button" class="btn pf-btn-add" @click="addClassification" :disabled="!classificationSelected">
            Add
          </button>
        </div>

        <ul class="pf-list" v-if="newClassification.length > 0">
          <li v-for="(cls, index) in newClassification" :key="index" class="pf-list-item">
            <span>{{ cls.name }}</span>
            <button type="button" class="pf-icon-btn" @click="removeClassification(index)" aria-label="Remove classification">
              <i class="bi bi-x"></i>
            </button>
          </li>
        </ul>
      </div>
    </section>

    <section class="pf-section">
      <h3 class="pf-section-title">Packaging &amp; units</h3>
      <div class="row g-3">
        <div class="col-sm-6">
          <label for="baseUnit" class="pf-label">Basic unit<span class="pf-required">*</span></label>
          <select id="baseUnit" name="Basic unit" class="form-select pf-input" v-model="baseUnit" required>
            <option value="" disabled>Select basic unit</option>
            <option v-for="unit in units" :key="unit.id" :value="unit.name">
              {{ unit.name }}
            </option>
          </select>
          <small v-if="!hasBasicUnit" class="pf-error">Basic unit is required.</small>
        </div>
      </div>

      <div class="pf-unit-rows" v-if="additionalUnits.length > 0">
        <div class="pf-unit-row" v-for="(additionalUnit, index) in additionalUnits" :key="index">
          <span class="pf-unit-row-label">Unit {{ index + 1 }}</span>
          <select class="form-select pf-input" v-model="additionalUnit.unitId">
            <option v-for="unit in units" :key="unit.id" :value="unit.id">
              {{ unit.name }}
            </option>
          </select>
          <input type="text" v-model="additionalUnit.noOfunits" placeholder="Qty"
            class="form-control pf-input pf-input-narrow">
          <button type="button" class="pf-icon-btn" @click="deleteUnit(index)" aria-label="Remove unit">
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </div>

      <button type="button" class="btn pf-btn-ghost" @click="addUnits">
        Add another unit
      </button>
    </section>

    <div class="pf-footer">
      <input type="submit" class="pf-submit" :value="((product == undefined) ? 'Submit' : 'Update')"
        :disabled="isSubmitButtonDisabled" />
    </div>
  </form>
</template>

<script>
export default {
  props: {
    product: undefined,
  },
  data() {
    return {
      productDescription: '',
      baseUnit: '',
      additionalIngredients: [],
      activeIngredient: '',
      activeIngredients: [],
      classificationSelected: '',
      classificatione: [],
      classificationFiltered: [],
      manufacturers: [],
      newClassification: [],
      owners: [],
      ownerr: '',
      strengths: [],
      activeIngredientstrength: '',
      barcode: '',
      manufacturere: '',
      strength: '',
      units: [],
      additionalUnits: [],
      referenceDataLoaded: null,
    };
  },

  computed: {
    hasBasicUnit() {
      return String(this.baseUnit || '').trim() !== '';
    },

    isSubmitButtonDisabled() {
      return (
        !this.hasBasicUnit ||
        this.productDescription.trim() === ""
      );
    },
  },

  methods: {
    addUnits() {
      this.additionalUnits.push({ unitId: null, noOfunits: "" })
    },

    deleteUnit(index) {
      this.additionalUnits.splice(index, 1);
    },

    async submitAdded() {
      if (this.isSubmitButtonDisabled) {
        return;
      }

      let dat = this;
      const isEditing = this.product !== undefined && this.product !== null;
      const action = isEditing ? 'update' : 'add';

      let payload = {
        info: `Are you sure you want to ${action} ${this.productDescription}?`,
        addfun: async function (state, page, axios) {
          try {
            if (isEditing) {
              const conflict = await dat.checkForConflict(axios, state);
              if (conflict) {
                payload.message = conflict;
                return;
              }
            }

            let o;

            if (isEditing) {
              // When updating, send the entire product object with updated fields
              o = {
                ...dat.product, // Spread the entire original product
                // Override with updated fields
                basiunit: dat.baseUnit,
                name: dat.productDescription,
                owners: dat.ownerr,
                manufacturer: dat.manufacturere,
                activeIngredient: dat.activeIngredient,
                activeIngredientstrength: dat.activeIngredientstrength,
                barcode: dat.barcode,
                // Collections with proper structure including id and productid
                productactiveCollection: dat.additionalIngredients.map((ingredient) => ({
                  ...(ingredient.id && { id: ingredient.id }), // Preserve id if exists
                  activeIngredient: ingredient.activeIngredient,
                  strength: ingredient.activeIngredientstrength || ingredient.strength || 0,
                  productid: dat.product.id
                })),
                productunitCollection: dat.additionalUnits.map((unit) => ({
                  ...(unit.id && { id: unit.id }), // Preserve id if exists
                  unitid: unit.unitId || unit.unitid,
                  noofunits: parseInt(unit.noOfunits || unit.noofunits) || 0,
                  productid: dat.product.id
                })),
                productclassificationCollection: dat.newClassification.map((item) => {
                  // Find existing classification to preserve its id
                  const existing = dat.product.productclassificationCollection?.find(
                    pc => pc.classification === item.id
                  );
                  return {
                    ...(existing?.id && { id: existing.id }), // Preserve id if exists
                    classification: item.id,
                    productid: dat.product.id
                  };
                }),
              };
            } else {
              // When adding, create a new object without IDs
              o = {
                basiunit: dat.baseUnit,
                name: dat.productDescription,
                owners: dat.ownerr,
                manufacturer: dat.manufacturere,
                activeIngredient: dat.activeIngredient,
                activeIngredientstrength: dat.activeIngredientstrength,
                barcode: dat.barcode,
                productactiveCollection: dat.additionalIngredients.map((ingredient) => ({
                  activeIngredient: ingredient.activeIngredient,
                  strength: ingredient.activeIngredientstrength || ingredient.strength || 0
                })),
                productunitCollection: dat.additionalUnits.map((unit) => ({
                  unitid: unit.unitId,
                  noofunits: parseInt(unit.noOfunits) || 0
                })),
                productclassificationCollection: dat.newClassification.map((item) => ({
                  classification: item.id
                })),
              };
            }

            // Use appropriate endpoint based on mode
            const endpoint = isEditing ? 'rest/mps/update' : 'rest/mps/add';
            const response = await dat.sendData(endpoint, o);

            if (!response) {
              payload.message = `An error occurred while ${action}ing the product`;
            } else if (response.data.sucessful) {
              if (!isEditing) {
                dat.resetForm();
              }
              console.log(response);
              payload.message = response.data.message;

              // Let the containing page know a product was added/updated so
              // it can refresh the (possibly stale) search results.
              dat.$emit('saved', { isEditing, productId: isEditing ? dat.product.id : null });

              // Close the modal after successful update
              if (isEditing) {
                $('#editProduct').modal('hide');
              }
            } else {
              payload.message = response.data.message;
            }
          } catch (error) {
            console.log(error);
            payload.message = `An error occurred while ${action}ing the product`;
          }
        },
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    addIngredient() {
      if (this.activeIngredient) {
        this.additionalIngredients.push({
          activeIngredient: this.activeIngredient,
          activeIngredientstrength: this.activeIngredientstrength || ''
        });
        this.activeIngredient = '';
        this.activeIngredientstrength = '';
      }
    },

    removeIngredient(index) {
      this.additionalIngredients.splice(index, 1);
    },

    getIngredientName(id) {
      const ingredient = this.activeIngredients.find(ing => ing.id === id);
      return ingredient ? ingredient.name : '';
    },

    addClassification() {
      if (this.classificationSelected) {
        const cls = this.classificationFiltered.find(c => c.id === this.classificationSelected);
        if (cls && !this.newClassification.find(c => c.id === cls.id)) {
          this.newClassification.push(cls);
        }
        this.classificationSelected = '';
      }
    },

    removeClassification(index) {
      this.newClassification.splice(index, 1);
    },

    resetForm() {
      this.baseUnit = '';
      this.additionalUnits = [];
      this.activeIngredient = '';
      this.additionalIngredients = [];
      this.activeIngredientstrength = '';
      this.barcode = '';
      this.classificationSelected = '';
      this.newClassification = [];
      this.classificatione = [];
      this.classificationFiltered = [];
      this.manufacturere = '';
      this.ownerr = '';
      this.productDescription = '';
    },

    async fetchData(url) {
      try {
        let response = await this.$axios.get(
          this.$store.state.urlBase + url
        );

        let data = response.data.sucessful;
        if (data === true) {
          return response
        }
      } catch (err) {
        console.log(err)
      }
      // null (not []) signals failure distinctly from "response with no data",
      // so callers can't accidentally read .data off it and crash.
      return null;
    },

    async sendData(url, data2) {
      try {
        // Return the response whether the backend accepted or rejected the
        // write - the caller needs response.data.message either way, not
        // just on success. Only a genuine network/exception failure yields
        // null (nothing to read a message off of).
        return await this.$axios.post(
          this.$store.state.urlBase + url, data2
        );
      } catch (err) {
        console.log(err)
      }
      return null;
    },

    // OPTIMISTIC CONCURRENCY CHECK - detect if another terminal has updated
    // this product since this edit form was opened. Returns a message string
    // if a conflict is detected (save should be blocked), otherwise null.
    // Any failure in the check itself is non-fatal: it just skips the check
    // rather than blocking the save on an unrelated network hiccup.
    async checkForConflict(axios, state) {
      if (!this.product || !this.product.id) return null;

      try {
        const response = await axios.get(
          `${state.urlBase}rest/mps/getproducts/50/0/${encodeURIComponent(this.product.name)}`
        );

        const responseData = response.data && response.data.data;
        let candidates = [];
        if (responseData && responseData.data) {
          candidates = responseData.data;
        } else if (Array.isArray(responseData)) {
          candidates = responseData;
        } else if (Array.isArray(response.data)) {
          candidates = response.data;
        }

        const freshProduct = candidates.find((p) => p.id === this.product.id);
        if (
          freshProduct &&
          this.product.uppdate &&
          freshProduct.uppdate &&
          freshProduct.uppdate !== this.product.uppdate
        ) {
          return "This product was changed by someone else since you opened this form. Close this form and reopen Edit to load the latest version before saving.";
        }
      } catch (error) {
        console.warn("Could not verify latest product version before saving:", error);
      }

      return null;
    },

    async loadReferenceData() {
      const [strengthsRes, unitsRes, ingredientsRes, classificationsRes, manufacturersRes] = await Promise.all([
        this.fetchData("rest/mps/loadall/1"),
        this.fetchData("rest/mps/loadall/2"),
        this.fetchData("rest/mps/loadall/3"),
        this.fetchData("rest/mps/loadall/4"),
        this.fetchData("rest/manuf/loadall"),
      ]);

      // A failed fetchData() call resolves to null rather than rejecting, so one
      // endpoint being down can't throw here and take the rest of the form (or,
      // since this component is always mounted in a hidden modal, the whole
      // page) down with it - it just leaves that dropdown empty.
      const extractList = (res) => (res && res.data && Array.isArray(res.data.data)) ? res.data.data : [];

      this.strengths = extractList(strengthsRes);
      this.units = extractList(unitsRes);
      this.activeIngredients = extractList(ingredientsRes);
      this.classificationFiltered = extractList(classificationsRes);
      this.classificatione = extractList(classificationsRes);
      // Owners share the manufacturer catalog until a distinct owners endpoint exists
      this.manufacturers = extractList(manufacturersRes);
      this.owners = extractList(manufacturersRes);
    },
  },

  async mounted() {
    let t = this
    $("#editProduct").on('shown.bs.modal', async function () {
      try {
        await t.referenceDataLoaded;
      } catch (error) {
        console.error("Failed to load product reference data:", error);
      }
      let y = t.product
      if (y) {
        // Normalize to the same shape addIngredient()/addUnits() produce for
        // freshly-added rows (activeIngredientstrength/unitId/noOfunits) -
        // the server returns strength/unitid/noofunits, and the template's
        // v-models read the camelCase names, so without this the existing
        // rows displayed blank even though their data was intact.
        t.additionalIngredients = (y.productactiveCollection || []).map((ingredient) => ({
          id: ingredient.id,
          activeIngredient: ingredient.activeIngredient,
          activeIngredientstrength: ingredient.activeIngredientstrength ?? ingredient.strength ?? '',
        }))
        t.additionalUnits = (y.productunitCollection || []).map((unit) => ({
          id: unit.id,
          unitId: unit.unitId ?? unit.unitid,
          noOfunits: unit.noOfunits ?? (unit.noofunits != null ? String(unit.noofunits) : ''),
        }))
        t.baseUnit = y.basiunit
        t.manufacturere = y.manufacturer
        t.productDescription = y.name
        t.ownerr = y.owners
        t.barcode = y.barcode
        // Deliberately not seeding t.activeIngredient/t.activeIngredientstrength
        // from y.activeIngredient/y.activeIngredientstrength: those are the
        // "pick one to add" staging fields for the ingredient select below,
        // not a display of the product's existing ingredients (that's
        // additionalIngredients, loaded above from productactiveCollection).
        // Seeding them from the product's legacy top-level scalar fields
        // (usually 0) made the select render blank - no option has value 0 -
        // and disabled the Add button, since 0 is falsy.

        // Load classifications - convert from product format to form format
        if (y.productclassificationCollection && y.productclassificationCollection.length > 0) {
          t.newClassification = y.productclassificationCollection.map(pc => {
            const cls = t.classificationFiltered.find(c => c.id === pc.classification);
            return cls || { id: pc.classification, name: 'Unknown' };
          });
        } else {
          t.newClassification = [];
        }
      }
    });

    this.referenceDataLoaded = this.loadReferenceData();
    try {
      await this.referenceDataLoaded;
    } catch (error) {
      // A failure here must never crash this component: it's rendered inside a
      // hidden modal that's always mounted on the Master List page, so an
      // unhandled rejection at this point takes down the whole page, not just
      // this form. (See loadReferenceData's own per-endpoint handling above -
      // this is a backstop, not the primary defense.)
      console.error("Failed to load product reference data:", error);
    }
  },
};
</script>

<style scoped>
/* One accent color (the app's own purple) reserved for the single primary
   action (Submit) and focus states. Everything else is flat neutral -
   ink, mid-grey text, and a visible-but-quiet border - so the accent still
   means something when it appears. */
.pf {
  --pf-border: #d6d6de;
  --pf-border-strong: #b7b7c3;
  --pf-ink: #1d1e22;
  --pf-muted: #6b6b76;
  --pf-faint: #8d8d97;

  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.pf-section {
  border: 1px solid var(--pf-border);
  border-radius: 6px;
  padding: 0.9rem 1rem;
}

.pf-section-title {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--pf-ink);
  margin: 0 0 0.6rem;
}

.pf-subgroup + .pf-divider {
  margin: 0.9rem 0;
}

.pf-divider {
  border-top: 1px solid var(--pf-border);
}

.pf-label {
  display: block;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--pf-muted);
  margin-bottom: 0.3rem;
}

.pf-required {
  color: var(--bs-danger);
  margin-left: 0.15rem;
}

/* Flat, clearly visible border on every field in this form - Bootstrap's
   own default is too faint to read as a boundary at a glance. */
.pf-input {
  font-size: 0.88rem;
  border: 1px solid var(--pf-border-strong);
  border-radius: 4px;
  box-shadow: none;
}

.pf-input:hover {
  border-color: #9c9ca9;
}

.pf-input:focus {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 3px rgba(var(--bs-primary-rgb), 0.15);
}

.pf-error {
  display: block;
  margin-top: 0.35rem;
  font-size: 0.75rem;
  color: var(--bs-danger);
}

.pf-hint {
  display: block;
  margin-top: 0.4rem;
  font-size: 0.72rem;
  color: var(--pf-faint);
}

/* Builders: a reference select plus its "Add" action, used by
   Active ingredients and Classification. */
.pf-builder {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.pf-builder .form-select {
  flex: 1 1 200px;
}

.pf-input-narrow {
  width: 110px;
  flex: 0 0 auto;
}

.pf-btn-add,
.pf-btn-ghost {
  flex: 0 0 auto;
  white-space: nowrap;
  background: #fff;
  color: var(--pf-ink);
  border: 1px solid var(--pf-border-strong);
  border-radius: 4px;
  font-size: 0.84rem;
  font-weight: 500;
  padding: 0 0.85rem;
}

.pf-btn-add:hover:not(:disabled),
.pf-btn-ghost:hover {
  border-color: #9c9ca9;
  background: #f7f7f9;
}

.pf-btn-add:disabled {
  opacity: 0.4;
}

.pf-btn-ghost {
  display: inline-block;
  margin-top: 0.75rem;
  border-style: dashed;
  padding: 0.4rem 0.85rem;
}

/* Added items: ingredients / classifications the user has built up */
.pf-list {
  list-style: none;
  margin: 0.6rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.pf-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid var(--pf-border);
  border-radius: 4px;
  padding: 0.4rem 0.5rem 0.4rem 0.65rem;
  font-size: 0.84rem;
  color: var(--pf-ink);
}

.pf-list-meta {
  color: var(--pf-faint);
  margin-left: 0.3rem;
}

.pf-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.6rem;
  height: 1.6rem;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--pf-faint);
  font-size: 0.8rem;
}

.pf-icon-btn:hover {
  background: #f2f2f4;
  color: var(--bs-danger);
}

/* Additional unit rows */
.pf-unit-rows {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-top: 0.85rem;
}

.pf-unit-row {
  display: grid;
  grid-template-columns: 4rem 1fr 5rem auto;
  align-items: center;
  gap: 0.5rem;
}

/* .pf-input-narrow's fixed width is sized for the flex .pf-builder rows
   (Strength) - inside this grid it made the qty input wider than its own
   5rem column, overflowing into (and visually clipping under) the delete
   icon. Here it should just fill the column instead. */
.pf-unit-row .pf-input-narrow {
  width: 100%;
}

.pf-unit-row-label {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--pf-muted);
}

/* Footer */
.pf-footer {
  display: flex;
  justify-content: center;
  padding-top: 0.4rem;
}

.pf-submit {
  min-width: 160px;
  height: 2.4rem;
  border: none;
  border-radius: 5px;
  background: var(--bs-primary);
  color: #fff;
  font-weight: 500;
  font-size: 0.9rem;
  box-shadow: none;
}

.pf-submit:hover:not(:disabled) {
  background: rgba(var(--bs-primary-rgb), 0.88);
}

.pf-submit:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 576px) {
  .pf-unit-row {
    grid-template-columns: 1fr auto;
    grid-template-areas:
      "label label"
      "select select"
      "qty remove";
  }

  .pf-unit-row-label { grid-area: label; }
  .pf-unit-row .form-select { grid-area: select; }
  .pf-unit-row .pf-input-narrow { grid-area: qty; }
  .pf-unit-row .pf-icon-btn { grid-area: remove; justify-self: end; }
}
</style>

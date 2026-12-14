<template>
  <div>
    <div v-if="loading" class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-2">Loading serial number...</p>
    </div>
    <div v-else>
      <h3>Serial Number: <strong>{{ generatedSerial || 'N/A' }}</strong></h3>
      <div class="modal-footer">
        <button @click="closeModal" type="button" data-bs-dismiss="modal" class="btn btn-secondary">Close</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    company: null,
  },
  data() {
    return {
      generatedSerial: null,
      loading: false
    };
  },
  methods: {
    async fetchSerial() {
      this.loading = true;
      try {
        const response = await this.$axios.get(this.$store.state.urlBase + `rest/adcomp/getserial/${this.company.id}`);
        console.log('API Response:', response.data);

        if (response.data.sucessful) {
          this.generatedSerial = response.data.data;
          console.log('Serial number fetched successfully');
          console.log('Serial:', this.generatedSerial);
        } else {
          console.log('Failed to fetch serial number', response.data.message);
          this.generatedSerial = 'N/A';
        }
      } catch (error) {
        console.error("Error fetching serial number:", error);
        this.generatedSerial = 'Error';
      } finally {
        this.loading = false;
      }
    },

    closeModal() {
      this.generatedSerial = null;
    }
  },
  mounted() {
    // Automatically fetch serial number when component is mounted
    if (this.company && this.company.id) {
      this.fetchSerial();
    }
  },
  watch: {
    // Re-fetch if company changes
    company(newCompany) {
      if (newCompany && newCompany.id) {
        this.fetchSerial();
      }
    }
  }
}
</script>

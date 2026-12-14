<template>
  <form class="form-horizontal" style="width: 90%; margin: 0 auto;" @submit.prevent="submitAdded">
    <fieldset>

      <div class="row justify-content-between text-left my-4">

        <!-- COMPANY NAME -->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="form-control-label">Company Name<span class="text-danger"> *</span></label>
          <input type="text" id="companyName" name="companyName" placeholder="Rigelis" v-model="formData.name" required>
        </div>

        <!-- EMAIL -->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="col-md-4 control-label">Email<span class="text-danger"> *</span></label>
          <input type="text" id="email" name="email" placeholder="rigelis@co.uk" v-model="formData.email" required>
        </div>
      </div>

      <div class="row justify-content-between text-left my-4">

        <!-- COMPANY TYPE -->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="form-control-label">Company Type<span class="text-danger"> *</span></label>
          <select id="companyType" name="companyType" v-model="formData.companytype" required :disabled="loadingTypes">
            <option value="" disabled>{{ loadingTypes ? 'Loading types...' : 'Select a company type' }}</option>
            <option v-for="type in companyTypes" :key="type.id" :value="type.id">
              {{ type.name }}
            </option>
          </select>
          <small v-if="companyTypes.length === 0 && !loadingTypes" class="text-muted">
            No company types available. <a href="#" @click.prevent="openManageTypes">Create one</a>
          </small>
        </div>

        <!-- LOCATION-->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="col-md-4 control-label">Location<span class="text-danger"> *</span></label>
          <input id="location" name="location" v-model="formData.location" required>
        </div>
      </div>

      <div class="row justify-content-between text-left my-4">
        <!-- TELEPHONE -->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="col-md-4 control-label">Telephone <span class="text-danger"> *</span></label>
          <input type="tel" id="telephone" name="telephone" placeholder="123-4567-8790" v-model="formData.tel1"
            required>
        </div>

        <!-- TELEPHONE 2-->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="col-md-4 control-label">Telephone 2<span class="text-danger"> *</span></label>
          <input type="tel" id="telephone2" name="telephone2" placeholder="123-4567-8790" v-model="formData.tel2">
        </div>
      </div>

      <!-- ADDRESS -->
      <div class="row justify-content-between text-left my-4">
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="col-md-4 control-label">Address<span class="text-danger"> *</span></label>
          <input id="address" name="address" placeholder="123 street" v-model="formData.address1" required>
        </div>

        <!-- ADDRESS 2 -->
        <div class="form-group col-sm-6 flex-column d-flex">
          <label class="col-md-4 control-label">Address 2<span class="text-danger"> *</span></label>
          <input id="address2" name="address2" placeholder="123 street" v-model="formData.address2">
        </div>
      </div>
      <!-- 

      <div class="row justify-content-between text-left my-4">

      </div> -->

      <div class="d-flex mt-6 justify-content-center">
        <input type="submit" class="custom-btn btn-2" :value="((company == undefined) ? 'Submit' : 'Update')"
          :disabled="isSubmitButtonDisabled" />
      </div>
    </fieldset>
  </form>
</template>

<script>
export default {
  props: {
    company: null,
  },
  data() {
    return {
      companies: [],
      companyTypes: [],
      loadingTypes: false,
      formData: {
        name: '',
        tel1: "",
        tel2: '',
        address1: '',
        address2: '',
        email: '',
        location: '',
        companytype: '',
      }
    };
  },

  computed: {
    isSubmitButtonDisabled() {
      return (
        !this.formData.name || this.formData.name.trim() === ''
      );
    },
  },

  methods: {
    async fetchCompanyTypes() {
      this.loadingTypes = true;
      try {
        const response = await this.$axios.get(this.$store.state.urlBase + "rest/comp/allcompanytypes");
        console.log('Company Types Response:', response.data);

        if (response.data.sucessful) {
          this.companyTypes = response.data.data || [];
          console.log('Company types fetched successfully');
        } else {
          console.log('Could not fetch company types', response.data.message);
        }
      } catch (error) {
        console.error("Error fetching company types:", error);
      } finally {
        this.loadingTypes = false;
      }
    },

    openManageTypes() {
      // Close the current modal and open the manage types modal
      $('#addCompany').modal('hide');
      $('#editCompany').modal('hide');
      $('#manageCompanyTypes').modal('show');
    },

    async submitAdded() {
      let dat = this;
      const isEditing = this.company !== null && this.company !== undefined;
      const action = isEditing ? 'update' : 'add';
      const endpoint = isEditing ? 'rest/adcomp/edit' : 'rest/adcomp/add';

      let payload = {
        info: `Are you sure you want to ${action} ${dat.formData.name}?`,
        addfun: async function (state, page, axios) {
          try {
            let response = await dat.$axios.post(dat.$store.state.urlBase + endpoint, dat.formData);
            console.log(response);

            if (response.data.sucessful) {
              if (!isEditing) {
                dat.resetForm();
              }
              payload.message = response.data.message;

              // Close the modal after successful operation
              $('#addCompany').modal('hide');
              $('#editCompany').modal('hide');

              // Emit event to parent to refresh the list
              dat.$emit('companyUpdated');
            } else {
              payload.message = response.data.message;
            }
          } catch (error) {
            console.log(error);
            payload.message = "An error occurred while " + action + "ing the company";
          }
        },
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    resetForm() {
      this.formData = {
        maincompanyid: '',
        name: '',
        companyType: null,
        location: '',
        tel1: '',
        tel2: '',
        address1: '',
        address2: '',
        email: '',
      };
    },
  },

  mounted() {
    // Fetch company types when component mounts
    this.fetchCompanyTypes();

    // Populate form if editing existing company
    if (this.company) {
      this.formData = { ...this.company };
    }
  },

  watch: {
    // Re-populate form if company prop changes
    company(newCompany) {
      if (newCompany) {
        this.formData = { ...newCompany };
      }
    }
  }

};
</script>


<style scoped>
.add {
  position: relative;
  top: 28px;
  right: 15px;
}

button {
  color: #3700ff;
  background-color: transparent;
  padding: 4px 8px;
  border: none;
  border-radius: 10px;
  margin-left: 10px;
  font-size: normal;
  border: 1px solid #3700ff;
}

button:hover {
  background-color: #3700ff;
  color: #fff;
}

button.on {
  color: #ec1b1b;
  background-color: transparent;
  border: 1px solid #ec1b1b;
}

.dropdown {
  position: relative;
  display: inline-block;
}

.dropdown .btn {
  background-color: #ffffff;
  color: #333333;
  padding: 8px 16px;
  font-size: 16px;
  border: none;
  cursor: pointer;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 1;
  list-style: none;
  background-color: #ffffff;
  padding: 0;
  margin: 0;
  border: 1px solid #cccccc;
}

.dropdown-menu li {
  padding: 8px 16px;
  cursor: pointer;
}

.dropdown-menu li:hover {
  background-color: #f2f2f2;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 1px;
  grid-auto-rows: minmax(40px, auto);
}

.preview-image {
  width: 100%;
  /* Adjust the width as needed */
  height: auto;
  /* Maintain aspect ratio */
  max-height: 150px;
  /* Set a maximum height if necessary */
}

.roleCon {
  display: flex;
  margin: 10px;
  justify-content: space-evenly;
}

#dateBkg {
  background-color: #b8b8b831;
  border: 1px solid #3030302c;
  border-radius: 8px;
}

#dateBkg:focus {
  background-color: #b8b8b831;
  border-radius: 10px;
}

/* input[type="text"],
select,
.form-select,
.input-file {
  border: 1px solid #555;
  /* Change #555 to your desired darker color */
/* }  */

.formCon {
  border-radius: 10px;
  background-color: #b8b8b831;
}

.tableColumn {
  width: 20%;
}

.plus {
  position: relative;
  left: 207px;
  bottom: 29px;
}
</style>
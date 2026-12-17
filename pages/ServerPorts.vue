<template>
  <div class="container-fluid">
    <div class="page-toolbar">
      <div class="app-tabs" role="tablist">
        <button type="button" class="app-tab" :class="{ active: activeTab === 'ports' }"
          @click="activeTab = 'ports'">Ports</button>
        <button type="button" class="app-tab" :class="{ active: activeTab === 'companies' }"
          @click="showCompanies">Companies</button>
        <button type="button" class="app-tab" :class="{ active: activeTab === 'remote' }"
          @click="showRemotePorts">Remote Port</button>
      </div>
      <div class="toolbar-actions">
        <div class="search-bar">
          <input v-model="searchText" type="text" :placeholder="searchPlaceholder" />
          <button type="button" class="search-bar-btn" tabindex="-1" aria-label="Search">
            <i class="bx bx-search"></i>
          </button>
        </div>
        <button type="button" class="custom-btn btn-2" @click="refreshList">Refresh</button>
      </div>
    </div>
    <div class="parent" v-show="activeTab === 'ports'">
      <div class="div1 card">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center col-12">
              <div class="d-flex align-items-center gap-2">
                <button type="button" class="custom-btn btn-2" @click="openAddPort">Add</button>
                <button type="button" class="custom-btn btn-2" @click="openAddAvailablePort">Add available port</button>
              </div>
              <span v-if="portMessage" class="text-danger">{{ portMessage }}</span>
            </div>
            <div class="tableFixHead2">
              <table class="table table-striped mt-2">
                <thead class="text-capitalize text-center fw-bolder text-primary">
                  <tr>
                    <th scope="col" class="header-cell col">Port</th>
                    <th scope="col" class="header-cell col">Setup</th>
                    <th scope="col" class="header-cell col"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="portRow in pagedPorts" :key="portRow.id" class="text-center">
                    <td><span class="port-pill">{{ portRow.port }}</span></td>
                    <td><span class="status-pill" :class="portRow.hassetup ? 'is-yes' : 'is-no'">{{ portRow.hassetup ? 'Yes' : 'No' }}</span></td>
                    <td class="action-cell">
                      <button v-if="!portRow.hassetup" type="button" class="action-btn" @click="setupServerPort(portRow)">Setup</button>
                      <button v-else type="button" class="action-btn" @click="updateServerPort(portRow)">Update</button>
                      <button type="button" class="action-btn danger" @click="deleteServerPort(portRow)">Delete</button>
                    </td>
                  </tr>
                  <tr v-if="filteredPorts.length === 0">
                    <td colspan="3" class="text-center">{{ serverPorts.length === 0 ? 'No server ports' : 'No matching ports' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="list-footer">
              <div class="list-total">{{ listRange(pagePorts, filteredPorts.length, serverPorts.length) }}</div>
              <div class="pager">
                <label class="page-size">
                  Rows
                  <select v-model.number="pageSize">
                    <option :value="20">20</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                </label>
                <button type="button" class="pager-btn" :disabled="pagePorts <= 1" @click="pagePorts = pagePorts - 1">Previous</button>
                <button v-for="n in pageNumbers(pagePorts, portPageCount)" :key="'port-' + n" type="button"
                  class="pager-btn" :class="{ active: n === pagePorts }" @click="pagePorts = n">{{ n }}</button>
                <button type="button" class="pager-btn" :disabled="pagePorts >= portPageCount" @click="pagePorts = pagePorts + 1">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="parent" v-show="activeTab === 'companies'">
      <div class="div1 card">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center col-12">
              <div class="d-flex align-items-center gap-2">
                <div class="app-tabs" role="group">
                  <button type="button" class="app-tab" :class="{ active: companyFilter === 'all' }"
                    @click="companyFilter = 'all'">All</button>
                  <button type="button" class="app-tab" :class="{ active: companyFilter === 'assigned' }"
                    @click="companyFilter = 'assigned'">Assigned</button>
                  <button type="button" class="app-tab" :class="{ active: companyFilter === 'none' }"
                    @click="companyFilter = 'none'">None</button>
                </div>
              </div>
              <span v-if="companyMessage" class="text-danger">{{ companyMessage }}</span>
            </div>
            <div class="tableFixHead2">
              <table class="table table-striped mt-2">
                <thead class="text-capitalize text-center fw-bolder text-primary">
                  <tr>
                    <th scope="col" class="header-cell col">#</th>
                    <th scope="col" class="header-cell col">Company</th>
                    <th scope="col" class="header-cell col">Tel</th>
                    <th scope="col" class="header-cell col">Location</th>
                    <th scope="col" class="header-cell col">Port</th>
                    <th scope="col" class="header-cell col"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, index) in pagedCompanies" :key="row.companyid" class="text-center">
                    <td>{{ (pageCompanies - 1) * pageSize + index + 1 }}</td>
                    <td>
                      <span>{{ row.name }}</span>
                      <span class="company-id">ID: {{ row.companyid }}</span>
                    </td>
                    <td>{{ row.tel1 }}</td>
                    <td>{{ row.location }}</td>
                    <td><span class="port-pill">{{ row.port ? row.port : 'None' }}</span></td>
                    <td class="action-cell">
                      <button type="button" class="action-btn" @click="startAssign(row)">{{ row.port ? 'Update' : 'Assign' }}</button>
                      <button v-if="row.port" type="button" class="action-btn danger" @click="unassignCompanyPort(row)">Unassign</button>
                    </td>
                  </tr>
                  <tr v-if="filteredCompanies.length === 0">
                    <td colspan="6" class="text-center">{{ emptyCompanyText }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="list-footer">
              <div class="list-total">{{ listRange(pageCompanies, filteredCompanies.length, companiesByAssignment.length) }}</div>
              <div class="pager">
                <label class="page-size">
                  Rows
                  <select v-model.number="pageSize">
                    <option :value="20">20</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                </label>
                <button type="button" class="pager-btn" :disabled="pageCompanies <= 1" @click="pageCompanies = pageCompanies - 1">Previous</button>
                <button v-for="n in pageNumbers(pageCompanies, companyPageCount)" :key="'company-' + n" type="button"
                  class="pager-btn" :class="{ active: n === pageCompanies }" @click="pageCompanies = n">{{ n }}</button>
                <button type="button" class="pager-btn" :disabled="pageCompanies >= companyPageCount" @click="pageCompanies = pageCompanies + 1">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="parent" v-show="activeTab === 'remote'">
      <div class="div1 card">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center col-12 flex-wrap gap-2">
              <div class="remote-filters">
                <span class="filter-label">isOnline</span>
                <div class="app-tabs" role="group">
                  <button type="button" class="app-tab" :class="{ active: localOnlineFilter === 'all' }"
                    @click="localOnlineFilter = 'all'">All</button>
                  <button type="button" class="app-tab" :class="{ active: localOnlineFilter === 'yes' }"
                    @click="localOnlineFilter = 'yes'">Yes</button>
                  <button type="button" class="app-tab" :class="{ active: localOnlineFilter === 'no' }"
                    @click="localOnlineFilter = 'no'">No</button>
                </div>
                <span class="filter-label">Last Online</span>
                <input type="date" v-model="lastOnlineFrom" class="date-range-input" aria-label="Last Online from">
                <span class="filter-label">to</span>
                <input type="date" v-model="lastOnlineTo" class="date-range-input" aria-label="Last Online to">
                <button v-if="lastOnlineFrom || lastOnlineTo" type="button" class="action-btn" @click="clearLastOnlineRange">Clear</button>
              </div>
              <span v-if="searchText" class="text-muted">Filtered by "{{ searchText }}"</span>
            </div>
            <div class="tableFixHead2">
              <table class="table table-striped mt-2">
                <thead class="text-capitalize text-center fw-bolder text-primary">
                  <tr>
                    <th scope="col" class="header-cell col">ID</th>
                    <th scope="col" class="header-cell col">Company Name</th>
                    <th scope="col" class="header-cell col">DB-Port</th>
                    <th scope="col" class="header-cell col">Macad</th>
                    <th scope="col" class="header-cell col">R-Host</th>
                    <th scope="col" class="header-cell col">R-Port</th>
                    <th scope="col" class="header-cell col" style="text-transform: none">isOnline</th>
                    <th scope="col" class="header-cell col">Last Online</th>
                    <th scope="col" class="header-cell col"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="company in pagedRemote" :key="company.id" class="text-center">
                    <td>{{ company.id }}</td>
                    <td>{{ company.company }}</td>
                    <td>{{ company.localdbport }}</td>
                    <td>{{ company.macad }}</td>
                    <td>{{ company.rhost }}</td>
                    <td><span class="port-pill">{{ company.rport }}</span></td>
                    <td><span class="status-pill" :class="company.islocalonline ? 'is-yes' : 'is-no'">{{ company.islocalonline ? 'Yes' : 'No' }}</span></td>
                    <td>{{ formatLocalOnlineDate(company.lastlocalonlinedate) }}</td>
                    <td class="action-cell">
                      <button type="button" class="action-btn" @click="editRemoteCompany(company)">Edit</button>
                    </td>
                  </tr>
                  <tr v-if="filteredRemote.length === 0">
                    <td colspan="9" class="text-center">{{ emptyRemoteText }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="list-footer">
              <div class="list-total">{{ listRange(pageRemote, filteredRemote.length, remoteByDate.length) }}</div>
              <div class="pager">
                <label class="page-size">
                  Rows
                  <select v-model.number="pageSize">
                    <option :value="20">20</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                </label>
                <button type="button" class="pager-btn" :disabled="pageRemote <= 1" @click="pageRemote = pageRemote - 1">Previous</button>
                <button v-for="n in pageNumbers(pageRemote, remotePageCount)" :key="'remote-' + n" type="button"
                  class="pager-btn" :class="{ active: n === pageRemote }" @click="pageRemote = n">{{ n }}</button>
                <button type="button" class="pager-btn" :disabled="pageRemote >= remotePageCount" @click="pageRemote = pageRemote + 1">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="addServerPort" tabindex="-1" aria-labelledby="addServerPortLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-md">
        <div class="modal-content">
          <div class="modal-header d-flex justify-content-between">
            <h5 class="modal-title" id="addServerPortLabel">Add port</h5>
            <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
          </div>
          <div class="modal-body">
            <form class="form-horizontal" style="width: 90%; margin: 0 auto;" @submit.prevent="addServerPort">
              <div class="form-group flex-column d-flex my-3">
                <label class="control-label">Port number<span class="text-danger"> *</span></label>
                <input v-model="newPort" type="number" min="1" required placeholder="Port number">
              </div>
              <span v-if="portMessage" class="text-danger">{{ portMessage }}</span>
              <div class="d-flex mt-4 justify-content-center">
                <button type="submit" class="custom-btn btn-2">Add</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="addAvailablePort" tabindex="-1" aria-labelledby="addAvailablePortLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-md">
        <div class="modal-content">
          <div class="modal-header d-flex justify-content-between">
            <h5 class="modal-title" id="addAvailablePortLabel">Add available port</h5>
            <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
          </div>
          <div class="modal-body">
            <p>Find a free port and add it to the list.</p>
            <span v-if="portMessage" class="text-danger">{{ portMessage }}</span>
            <div class="d-flex mt-4 justify-content-center">
              <button type="button" class="custom-btn btn-2" @click="addAvailablePort">Add</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="assignCompanyPort" tabindex="-1" aria-labelledby="assignCompanyPortLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-md">
        <div class="modal-content">
          <div class="modal-header d-flex justify-content-between">
            <h5 class="modal-title" id="assignCompanyPortLabel">{{ editingCompany && editingCompany.port ? 'Update port' : 'Assign port' }}</h5>
            <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
          </div>
          <div class="modal-body">
            <form class="form-horizontal" style="width: 90%; margin: 0 auto;" @submit.prevent="saveCompanyPort">
              <div class="form-group flex-column d-flex my-3">
                <label class="control-label">
                  Company
                  <span v-if="editingCompany" class="company-id">ID: {{ editingCompany.companyid }}</span>
                </label>
                <input type="text" :value="editingCompany ? editingCompany.name : ''" readonly>
              </div>
              <div class="form-group flex-column d-flex my-3">
                <label class="control-label">Port<span class="text-danger"> *</span></label>
                <select v-model="selectedAssignPort" required>
                  <option value="">Select port</option>
                  <option v-for="portRow in serverPorts" :key="portRow.id" :value="portRow.port">{{ portRow.port }}</option>
                </select>
              </div>
              <span v-if="companyMessage" class="text-danger">{{ companyMessage }}</span>
              <div class="d-flex mt-4 justify-content-center">
                <button type="submit" class="custom-btn btn-2">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="editRemoteCompany" tabindex="-1" aria-labelledby="editRemoteLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-md">
        <div class="modal-content">
          <div class="modal-header d-flex justify-content-between">
            <h5 class="modal-title" id="editRemoteLabel">{{ selectedCompanyName }}</h5>
            <i data-bs-dismiss="modal" class="bi btn btn-sm text-danger fs-4 bi-x-square-fill"></i>
          </div>
          <div class="modal-body">
            <form class="form-horizontal" style="width: 90%; margin: 0 auto;" @submit.prevent="submitRemote">
              <fieldset>
                <div class="row justify-content-between text-left my-4">
                  <div class="form-group col-sm-6 flex-column d-flex">
                    <label class="control-label">DB-Port<span class="text-danger"> *</span></label>
                    <input type="text" v-model.trim="localCompany.localdbport" required>
                  </div>
                  <div class="form-group col-sm-6 flex-column d-flex">
                    <label class="control-label">R-Host<span class="text-danger"> *</span></label>
                    <input type="text" v-model.trim="localCompany.rhost" required>
                  </div>
                </div>
                <div class="d-flex mt-6 justify-content-center">
                  <button type="submit" class="custom-btn btn-2">Submit</button>
                </div>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      serverPorts: [],
      newPort: '',
      portMessage: '',
      activeTab: 'ports',
      companyPorts: [],
      companyMessage: '',
      editingCompany: null,
      selectedAssignPort: '',
      companyServer: [],
      selectedCompany: null,
      selectedCompanyName: '',
      localCompany: {},
      searchText: '',
      companyFilter: 'all',
      localOnlineFilter: 'all',
      lastOnlineFrom: '',
      lastOnlineTo: '',
      pageSize: 20,
      pagePorts: 1,
      pageCompanies: 1,
      pageRemote: 1
    };
  },
  watch: {
    searchText() {
      this.pagePorts = 1;
      this.pageCompanies = 1;
      this.pageRemote = 1;
    },
    pageSize() {
      this.pagePorts = 1;
      this.pageCompanies = 1;
      this.pageRemote = 1;
    },
    companyFilter() {
      this.pageCompanies = 1;
    },
    localOnlineFilter() {
      this.pageRemote = 1;
    },
    lastOnlineFrom() {
      this.pageRemote = 1;
    },
    lastOnlineTo() {
      this.pageRemote = 1;
    },
    filteredPorts() {
      this.pagePorts = Math.min(this.pagePorts, this.portPageCount);
    },
    filteredCompanies() {
      this.pageCompanies = Math.min(this.pageCompanies, this.companyPageCount);
    },
    filteredRemote() {
      this.pageRemote = Math.min(this.pageRemote, this.remotePageCount);
    }
  },
  computed: {
    searchPlaceholder() {
      if (this.activeTab === 'companies') {
        return 'Search company, telephone, location, or port';
      }
      if (this.activeTab === 'remote') {
        return 'Search company, host, MAC, or port';
      }
      return 'Search port';
    },
    filteredPorts() {
      const query = this.searchText.trim().toLowerCase();
      if (!query) {
        return this.serverPorts;
      }
      return this.serverPorts.filter(portRow => {
        const setup = portRow.hassetup ? 'yes setup' : 'no';
        return String(portRow.port).includes(query) || setup.includes(query);
      });
    },
    companiesByAssignment() {
      if (this.companyFilter === 'assigned') {
        return this.companyPorts.filter(row => row.port);
      }
      if (this.companyFilter === 'none') {
        return this.companyPorts.filter(row => !row.port);
      }
      return this.companyPorts;
    },
    filteredCompanies() {
      const query = this.searchText.trim().toLowerCase();
      if (!query) {
        return this.companiesByAssignment;
      }
      return this.companiesByAssignment.filter(row => {
        return [row.name, row.companyid, row.tel1, row.location, row.port].join(' ').toLowerCase().includes(query);
      });
    },
    emptyCompanyText() {
      if (this.companyPorts.length === 0) {
        return 'No companies';
      }
      if (this.searchText.trim()) {
        return 'No matching companies';
      }
      if (this.companyFilter === 'assigned') {
        return 'No assigned companies';
      }
      if (this.companyFilter === 'none') {
        return 'No companies without a port';
      }
      return 'No matching companies';
    },
    remoteByOnline() {
      if (this.localOnlineFilter === 'yes') {
        return this.companyServer.filter(company => company.islocalonline);
      }
      if (this.localOnlineFilter === 'no') {
        return this.companyServer.filter(company => !company.islocalonline);
      }
      return this.companyServer;
    },
    remoteByDate() {
      return this.remoteByOnline.filter(company => this.inLastOnlineRange(company.lastlocalonlinedate));
    },
    filteredRemote() {
      const query = this.searchText.trim().toLowerCase();
      if (!query) {
        return this.remoteByDate;
      }
      return this.remoteByDate.filter(company => {
        return [company.id, company.company, company.localdbport, company.macad, company.rhost, company.rport, company.islocalonline ? 'yes' : 'no', this.formatLocalOnlineDate(company.lastlocalonlinedate)]
          .join(' ').toLowerCase().includes(query);
      });
    },
    emptyRemoteText() {
      if (this.companyServer.length === 0) {
        return 'No remote ports';
      }
      if (this.searchText.trim()) {
        return 'No matching remote ports';
      }
      if (this.lastOnlineFrom || this.lastOnlineTo) {
        return 'No computers in this Last Online range';
      }
      if (this.localOnlineFilter === 'yes') {
        return 'No online computers';
      }
      if (this.localOnlineFilter === 'no') {
        return 'No offline computers';
      }
      return 'No matching remote ports';
    },
    portPageCount() {
      return this.pageCount(this.filteredPorts.length);
    },
    companyPageCount() {
      return this.pageCount(this.filteredCompanies.length);
    },
    remotePageCount() {
      return this.pageCount(this.filteredRemote.length);
    },
    pagedPorts() {
      return this.pageSlice(this.filteredPorts, this.pagePorts);
    },
    pagedCompanies() {
      return this.pageSlice(this.filteredCompanies, this.pageCompanies);
    },
    pagedRemote() {
      return this.pageSlice(this.filteredRemote, this.pageRemote);
    }
  },
  methods: {
    async fetchServerPorts() {
      try {
        const response = await this.$axios.get(this.$store.state.urlBase + "rest/serport/all");
        if (response.data.sucessful) {
          this.serverPorts = response.data.data || [];
          this.portMessage = '';
        } else {
          this.portMessage = response.data.message;
        }
      } catch (error) {
        this.portMessage = "Could not load server ports";
      }
    },

    openAddPort() {
      this.portMessage = '';
      this.newPort = '';
      $("#addServerPort").modal('show');
    },

    openAddAvailablePort() {
      this.portMessage = '';
      $("#addAvailablePort").modal('show');
    },

    async addServerPort() {
      this.portMessage = '';
      const port = Number(this.newPort);
      if (!port || port <= 0) {
        this.portMessage = "Enter a port number";
        return;
      }
      let dat = this;
      let payload = {};
      payload.info = "Add port " + port + "?";
      payload.addfun = async function () {
        try {
          const response = await dat.$axios.get(dat.$store.state.urlBase + "rest/serport/add/" + port);
          if (response.data.sucessful) {
            dat.newPort = '';
            $("#addServerPort").modal('hide');
            await dat.fetchServerPorts();
            payload.message = "Port added";
          } else {
            dat.portMessage = response.data.message;
            payload.message = response.data.message;
          }
        } catch (error) {
          dat.portMessage = "Could not add server port";
          payload.message = dat.portMessage;
        }
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    addAvailablePort() {
      this.portMessage = '';
      let dat = this;
      let payload = {};
      payload.info = "Find an available port and add it?";
      payload.addfun = async function () {
        try {
          const response = await dat.$axios.get(dat.$store.state.urlBase + "rest/serport/addavailable");
          if (response.data.sucessful) {
            $("#addAvailablePort").modal('hide');
            await dat.fetchServerPorts();
            const added = response.data.data && response.data.data.port;
            payload.message = added ? "Port " + added + " added" : "Port added";
          } else {
            dat.portMessage = response.data.message || "No available port";
            payload.message = dat.portMessage;
          }
        } catch (error) {
          dat.portMessage = "Could not add an available port";
          payload.message = dat.portMessage;
        }
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    setupServerPort(portRow) {
      let dat = this;
      let payload = {};
      payload.info = "Set up the service for port " + portRow.port + "?";
      payload.addfun = async function () {
        await dat.runPortAction(portRow, "setup");
        payload.message = dat.portMessage || "Setup finished";
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    updateServerPort(portRow) {
      let dat = this;
      let payload = {};
      payload.info = "Update the service for port " + portRow.port + "?";
      payload.addfun = async function () {
        await dat.runPortAction(portRow, "update");
        payload.message = dat.portMessage || "Update finished";
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    async runPortAction(portRow, action) {
      this.portMessage = '';
      try {
        const response = await this.$axios.get(this.$store.state.urlBase + "rest/serport/" + action + "/" + portRow.id);
        if (response.data.sucessful) {
          await this.fetchServerPorts();
        } else {
          this.portMessage = response.data.message || "Could not " + action + " port " + portRow.port;
        }
      } catch (error) {
        this.portMessage = "Could not " + action + " port " + portRow.port;
      }
    },

    clearLastOnlineRange() {
      this.lastOnlineFrom = '';
      this.lastOnlineTo = '';
    },

    lastOnlineDay(value) {
      const formatted = this.formatLocalOnlineDate(value);
      const match = String(formatted).match(/^(\d{4}-\d{2}-\d{2})/);
      return match ? match[1] : '';
    },

    inLastOnlineRange(value) {
      const day = this.lastOnlineDay(value);
      if (this.lastOnlineFrom && (!day || day < this.lastOnlineFrom)) {
        return false;
      }
      if (this.lastOnlineTo && (!day || day > this.lastOnlineTo)) {
        return false;
      }
      return true;
    },

    formatLocalOnlineDate(value) {
      if (value == null || value === '') {
        return '';
      }
      const text = String(value).replace('T', ' ');
      if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return text;
      }
      if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(text)) {
        return text.length >= 19 ? text.substring(0, 19) : text;
      }
      const date = new Date(typeof value === 'number' || /^\d+$/.test(text) ? Number(text) : value);
      if (Number.isNaN(date.getTime())) {
        return text;
      }
      const pad = function (n) {
        return String(n).padStart(2, '0');
      };
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
        + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
    },
    pageCount(length) {
      return Math.max(1, Math.ceil(length / this.pageSize));
    },
    pageSlice(list, page) {
      const start = (page - 1) * this.pageSize;
      return list.slice(start, start + this.pageSize);
    },
    pageNumbers(current, count) {
      const size = 5;
      let start = Math.max(1, current - 2);
      let end = Math.min(count, start + size - 1);
      start = Math.max(1, end - size + 1);
      const pages = [];
      for (let n = start; n <= end; n++) {
        pages.push(n);
      }
      return pages;
    },
    listRange(page, shown, all) {
      if (shown === 0) {
        return this.searchText.trim() ? 'Showing 0 of ' + all : 'Total: 0';
      }
      const start = (page - 1) * this.pageSize + 1;
      const end = Math.min(page * this.pageSize, shown);
      if (this.searchText.trim() && shown !== all) {
        return 'Showing ' + start + '–' + end + ' of ' + shown + ' matches';
      }
      return 'Showing ' + start + '–' + end + ' of ' + all;
    },

    async deleteServerPort(portRow) {
      let dat = this;
      let payload = {};
      payload.info = "Are you sure you want to delete port " + portRow.port + "?";
      payload.addfun = async function () {
        try {
          let response = await dat.$axios.get(dat.$store.state.urlBase + "rest/serport/del/" + portRow.id);
          if (response.data.sucessful) {
            dat.serverPorts = dat.serverPorts.filter(row => row.id !== portRow.id);
            dat.portMessage = '';
          } else {
            dat.portMessage = response.data.message || "Failed to delete";
            payload.message = dat.portMessage;
          }
        } catch (err) {
          dat.portMessage = "Could not delete port";
        }
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    refreshList() {
      if (this.activeTab === 'companies') {
        this.fetchServerPorts();
        this.fetchCompanyPorts();
      } else if (this.activeTab === 'remote') {
        this.fetchServers();
      } else {
        this.fetchServerPorts();
      }
    },

    showCompanies() {
      this.activeTab = 'companies';
      this.fetchServerPorts();
      this.fetchCompanyPorts();
    },

    showRemotePorts() {
      this.activeTab = 'remote';
      this.fetchServers();
    },

    async fetchServers() {
      try {
        const response = await this.$axios.get(this.$store.state.urlBase + "rest/adcomp/computers");
        if (response.data.sucessful) {
          this.companyServer = response.data.data || [];
        } else {
          this.companyServer = [];
        }
      } catch (error) {
        this.companyServer = [];
      }
    },

    editRemoteCompany(company) {
      this.selectedCompany = company;
      this.selectedCompanyName = company.company;
      this.localCompany = { ...company };
      $("#editRemoteCompany").modal('show');
    },

    submitRemote() {
      if (!this.selectedCompany) {
        return;
      }
      let dat = this;
      let payload = {};
      payload.info = "Save remote port changes for " + this.selectedCompanyName + "?";
      payload.addfun = function () {
        dat.selectedCompany.localdbport = dat.localCompany.localdbport;
        dat.selectedCompany.rhost = dat.localCompany.rhost;
        $("#editRemoteCompany").modal('hide');
        payload.message = "Saved";
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    async fetchCompanyPorts() {
      try {
        const response = await this.$axios.get(this.$store.state.urlBase + "rest/serport/companyall");
        if (response.data.sucessful) {
          this.companyPorts = response.data.data || [];
          this.companyMessage = '';
        } else {
          this.companyMessage = response.data.message;
        }
      } catch (error) {
        this.companyMessage = "Could not load companies";
      }
    },

    companyWithId(row) {
      if (!row) {
        return '';
      }
      return row.name + " (ID: " + row.companyid + ")";
    },

    async startAssign(row) {
      this.editingCompany = row;
      this.selectedAssignPort = row.port ? String(row.port) : '';
      this.companyMessage = '';
      if (this.serverPorts.length === 0) {
        await this.fetchServerPorts();
      }
      $("#assignCompanyPort").modal('show');
    },

    async saveCompanyPort() {
      if (!this.editingCompany) {
        return;
      }
      const port = Number(this.selectedAssignPort);
      if (!port || port <= 0) {
        this.companyMessage = "Select a port";
        return;
      }
      const company = this.editingCompany;
      let dat = this;
      let payload = {};
      payload.info = (company.port ? "Change " : "Assign ") + this.companyWithId(company) + " to port " + port + "?";
      payload.addfun = async function () {
        try {
          const response = await dat.$axios.get(dat.$store.state.urlBase + "rest/serport/assigncompany/"
            + company.companyid + "/" + port);
          if (response.data.sucessful) {
            dat.editingCompany = null;
            dat.selectedAssignPort = '';
            $("#assignCompanyPort").modal('hide');
            await dat.fetchCompanyPorts();
            payload.message = "Saved";
          } else {
            dat.companyMessage = response.data.message;
            payload.message = response.data.message;
          }
        } catch (error) {
          dat.companyMessage = "Could not save company port";
          payload.message = dat.companyMessage;
        }
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },

    unassignCompanyPort(row) {
      let dat = this;
      let payload = {};
      payload.info = "Unassign port " + row.port + " from " + this.companyWithId(row) + "?";
      payload.addfun = async function () {
        try {
          let response = await dat.$axios.get(dat.$store.state.urlBase + "rest/serport/unassigncompany/" + row.companyid);
          if (response.data.sucessful) {
            if (dat.editingCompany && dat.editingCompany.companyid === row.companyid) {
              dat.editingCompany = null;
              dat.selectedAssignPort = '';
            }
            await dat.fetchCompanyPorts();
            dat.companyMessage = '';
            payload.message = "Unassigned";
          } else {
            dat.companyMessage = response.data.message || "Could not unassign";
            payload.message = dat.companyMessage;
          }
        } catch (err) {
          dat.companyMessage = "Could not unassign company port";
          payload.message = dat.companyMessage;
        }
      };
      this.$store.commit("showSimpleYesOrNo2", payload);
    },
  },

  mounted() {
    this.fetchServerPorts();
  }
};
</script>

<style scoped>
.container-fluid {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 8.5rem);
  min-height: 0;
}

.parent {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  margin: 0.75rem 1rem 1rem;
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

.div1 {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  height: auto;
  overflow: hidden;
}

.div1 > .card {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  height: auto;
}

.div1 .card-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.div1 .card-body > .d-flex {
  flex: 0 0 auto;
}

.tableFixHead2 {
  flex: 1 1 auto;
  min-height: 0;
  height: auto;
  overflow-y: auto;
  text-align: left;
}

.tableFixHead2 thead th {
  position: sticky;
  top: 0px;
  background: #fff;
  border-bottom: 1px solid #000;
  z-index: 1;
}


.remote-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-label {
  color: #5c5470;
  font-size: 0.85rem;
  font-weight: 700;
}

.date-range-input {
  width: 158px;
  height: 42px;
  min-height: 42px;
  padding: 0 0.6rem;
  border: 1px solid #d9d2ea;
  border-radius: 10px;
  background: #fff;
  font-family: inherit;
}

.company-id {
  display: inline-block;
  margin-left: 0.45rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: #efeaf6;
  color: hsl(264, 39%, 40%);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.port-pill {
  display: inline-block;
  min-width: 4.5rem;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: #f3eefe;
  color: hsl(264, 39%, 51%);
  font-weight: 600;
}

.status-pill {
  display: inline-block;
  padding: 0.15rem 0.7rem;
  border-radius: 999px;
  font-weight: 600;
}

.status-pill.is-yes {
  background: #e7f6ec;
  color: hsl(126, 48%, 32%);
}

.status-pill.is-no {
  background: #fdecec;
  color: hsl(0, 80%, 42%);
}

.action-cell {
  white-space: nowrap;
}

.action-btn {
  margin: 0 0.2rem;
  min-height: 34px;
  padding: 0.3rem 0.75rem;
  border: 1px solid hsl(264, 39%, 51%);
  border-radius: 10px;
  background: #fff;
  color: hsl(264, 39%, 51%);
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
}

.action-btn:hover {
  background: #f6f1fc;
}

.action-btn.danger {
  border-color: hsl(0, 80%, 47%);
  color: hsl(0, 80%, 47%);
}

.header-cell {
  border-bottom: 1px solid #000;
}

.card {
  background-color: #fff;
  box-shadow: 0 8px 24px rgba(44, 36, 64, 0.06);
  border-radius: 10px;
}

.page-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 1rem 1rem 0;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.list-footer {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #efeaf6;
  background: #fff;
}

.list-total {
  font-weight: 700;
  color: hsl(264, 39%, 51%);
}

.pager {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.page-size {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-right: 0.4rem;
  color: #5c5470;
  font-size: 0.85rem;
  font-weight: 600;
}

.page-size select {
  width: 72px;
  height: 34px;
  min-height: 34px;
  padding: 0 1.6rem 0 0.55rem;
}

.pager-btn {
  min-width: 34px;
  height: 34px;
  min-height: 34px;
  padding: 0 0.65rem;
  border: 1px solid #e4dcef;
  border-radius: 8px;
  background: #fff;
  color: #5c5470;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
}

.pager-btn.active {
  background: hsl(264, 39%, 51%);
  border-color: hsl(264, 39%, 51%);
  color: #fff;
}

.pager-btn:disabled {
  opacity: 0.45;
}

.app-tabs {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.2rem;
  border-radius: 10px;
  background: #f3eefe;
}

.app-tab {
  height: 36px;
  padding: 0 0.9rem;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: hsl(264, 39%, 51%);
  font-family: inherit;
  font-weight: 600;
}

.app-tab.active {
  background: hsl(264, 39%, 51%);
  color: #fff;
}

.search-bar {
  display: flex;
  width: 280px;
  height: 40px;
}

.search-bar input {
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 0 0.75rem;
  border: 1px solid #d9d2ea;
  border-right: none;
  border-radius: 8px 0 0 8px;
  background: #fff;
  font-family: inherit;
}

.search-bar-btn {
  width: 42px;
  height: 40px;
  border: none;
  border-radius: 0 8px 8px 0;
  background: hsl(264, 39%, 51%);
  color: #fff;
}

.custom-btn {
  width: auto;
  min-width: 100px;
  padding: 0 0.9rem;
}

</style>

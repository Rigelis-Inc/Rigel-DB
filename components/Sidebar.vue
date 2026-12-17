<template>
  <div>
    <div :class="['sidebar', { active: isSidebarActive }]" @mouseenter="onSidebarEnter"
      @mouseleave="onSidebarLeave">
      <div class="top">
        <div class="logo">
          <nuxt-link to="/company">
            <img src="../assets/images/rigellogo.png" class="rlogo" />
          </nuxt-link>
          <span class="rName">Rigel OS</span>
        </div>

        <nuxt-link to="/company">
          <img src="../assets/images/rigellogo.png" id="btn" />
        </nuxt-link>
      </div>

      <div class="userRoleContainer">
        <ul v-for="(role, index) in allRoles" :key="index">
          <li>
            <nuxt-link :to="role.address" :class="{'nav-link': true, active: role.address === selectedRoleAddress,}" 
              @click.native="selectRole(role.address)">
              <div class="role-wrapper">
                <i class="icon" :class="getRoleIconClass(role.name)"></i>
                <span class="iconName">{{ (role.name) }}</span>
              </div>
              <span class="tooltip">{{ role.name }}</span>
            </nuxt-link>
          </li>
        </ul>
      </div>

      <ul class="logoutItem">
        <li>
          <nuxt-link to="/" :class="{'nav-link': true,}" @click.native="selectRole('/')">
            <div class="role-wrapper">
              <i class="icon bx bx-user-circle"></i>
              <span class="iconName">Profile</span>
            </div>
          </nuxt-link>
        </li>
      </ul>
      
    </div>

    <!-- Modal -->
    <div
      class="modal fade"
      id="exampleModal43"
      tabindex="-1"
      aria-labelledby="exampleModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div
          class="modal-content"
          style="margin-left: 170px; padding: 2rem; border-radius: 1rem"
        >
          <div class="modal-body" style="border-radius: 1rem">
            <div
              class="d-flex"
              style="justify-content: center; margin-bottom: 0.5rem"
            >
              <i
                class="bx bx-error-circle"
                style="font-size: 4rem; color: hsl(331, 100%, 50%)"
              ></i>
            </div>
            <div>
              <h5 style="text-align: center">
                <span style="font-weight: bold">Andrew</span> <br />
                Are you sure you want to log out?
              </h5>
            </div>
            <div
              class="d-flex"
              style="margin-top: 1rem; justify-content: center"
            >
              <div style="width: 50%">
                <button
                  style="width: 90%; padding: 0.3rem"
                  type="button"
                  @click="runLogout"
                  class="btn btn-danger text-white"
                >
                  Yes
                </button>
              </div>
              <div style="width: 50%">
                <button
                  style="width: 90%; padding: 0.3rem"
                  type="button"
                  data-bs-dismiss="modal"
                  class="btn btn-secondary text-white"
                >
                  No
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="isNarrow && isSidebarActive" class="sidebar-backdrop" @click="isSidebarActive = false"></div>

    <!-- NAVBAR BEGINS-->
    <div class="main-content">
      <div>
        <div class="navBar">
          <button v-if="isNarrow" type="button" class="menu-btn" @click="isSidebarActive = !isSidebarActive" aria-label="Menu">
            <i class="bx" :class="isSidebarActive ? 'bx-x' : 'bx-menu'"></i>
          </button>
          <div class="nav-place">
            <h6 class="bold">New Discovery Pharmacy</h6>
            <p>Nii Awoshika St. - Tabora</p>
          </div>
          <div class="nav-time">
            <h6 class="bold">{{ currentTime }}</h6>
            <p>{{ currentDate }}</p>
            <p class="nav-meta">{{ ip }} · {{ host }}</p>
          </div>
          <div class="nav-user">
            <img src="../assets/images/Iman Gadzhi.jpg" class="user-img2" alt="" />
            <div>
              <h6 class="bold">Andrew</h6>
              <p>Admin</p>
            </div>
            <button type="button" class="logout-btn" data-bs-toggle="modal" data-bs-target="#exampleModal43" title="Log out">
              <i class="bx bx-log-out"></i>
            </button>
          </div>
        </div>
        <nuxt />
      </div>
    </div>
    <!-- NAVBAR ENDS -->

  </div>
</template>
<script>
import "boxicons/css/boxicons.min.css";
export default {
  data() {
    return {
      currentTime: "",
      currentDate: "",
      isSidebarActive: false,
      isNarrow: false,
      selectedRoleTag: "",
      selectedRoleAddress: "",
      ip: "172.31.87.122",
      host: "EC2AMAZ-7ND18HK",
      allRoles: [
        {
          name: "Company",
          address: "/company",
        },
        {
          name: "Server Ports",
          address: "/serverports",
        },
        {
          name: "Database",
          address: "/database",
        },
        {
          name: "Master List",
          address: "/masterlist",
        },
        {
          name: "Classification",
          address: "/classification",
        },
        {
          name: "Version Monitor",
          address: "/versionmonitor",
        },
        {
          name: "Settings",
          address: "/settings",
        },
        {
          name: "Suppliers",
          address: "/suppliers",
        },
        {
          name: "Manufacturer",
          address: "/manufacturer",
        },
      ],
      timermoniter: undefined,
    };
  },

  methods: {
    formatTime(date) {
      const hours12 = date.getHours() % 12 || 12;
      const minutes = date.getMinutes();
      const isAm = date.getHours() < 12;
      return `${hours12.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")} ${isAm ? "AM" : "PM"}`;
    },
    formatDate(date) {
      const DAYS = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const MONTHS = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];
      return `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]
        } ${date.getDate()} ${date.getFullYear()}`;
    },
    updateTimeAndDate() {
      const now = new Date();
      console.log('Updating time and date:', now);
      this.currentTime = this.formatTime(now);
      this.currentDate = this.formatDate(now);
    },
    toggleSidebar() {
      this.isSidebarActive = !this.isSidebarActive;
      this.selectedRoleAddress = "";
    },

    checkWidth() {
      this.isNarrow = window.innerWidth <= 991;
      if (!this.isNarrow) {
        this.isSidebarActive = false;
      }
    },

    onSidebarEnter() {
      if (!this.isNarrow) {
        this.isSidebarActive = true;
      }
    },

    onSidebarLeave() {
      if (!this.isNarrow) {
        this.isSidebarActive = false;
      }
    },

    selectRole(address) {
      this.selectedRoleAddress = address;
      if (this.isNarrow) {
        this.isSidebarActive = false;
      }
    },

    async runLogout() {
      try {
        let response = await this.$axios.get(
          this.$store.state.urlBase + "logout"
        );
        console.log(response);

        if (response.data.sucessful == true) {
          console.log("Logged out");
          try {
            clearInterval(this.timermoniter);
          } catch (err) {}
          window.location.reload(true);
        } else {
          // console.log("LOGGED IN");
        }
      } catch (error) {
        this.error = error.message;
        console.log(error);
      }
      },

    getRoleIconClass(roleName) {
      switch (roleName) {
        case "Company":
          return "bx bxs-business";
        case "Server Ports":
          return "bx bx-server";
        case "Database":
          return "bx bx-analyse";
        case "Master List":
          return "bx bx-history";
        case "Classification":
          return "bx bx-category";
        case "Version Monitor":
          return "bx bx-cube-alt";
        case "Settings":
          return "bx bx-cog";
        case "Suppliers":
          return "bx bxs-package";
        case "Manufacturer":
          return "bx bxs-factory";
        default:
          return "bx bxs-reset";
      }
    },

    // scrollToListItem() {
    //   const listItems = this.$refs.listItem;
    //   if (listItems && listItems.length > 0) {
    //     listItems[0].scrollIntoView({
    //       behavior: "smooth",
    //       block: "start",
    //     });
    //   }
    // },
  },

  mounted() {
    // this.scrollToListItem();
    this.updateTimeAndDate();
    this.timer = setInterval(() => {
      this.updateTimeAndDate();
    }, 30000);

    this.selectedRoleAddress = this.$route.path;
    this.checkWidth();
    window.addEventListener('resize', this.checkWidth);
  },


  beforeDestroy() {
    clearInterval(this.timer);
    window.removeEventListener('resize', this.checkWidth);
  },

  watch: {
    '$route.path'(newPath) {
      this.selectedRoleAddress = newPath;
      if (this.isNarrow) {
        this.isSidebarActive = false;
      }
    }
  },
};
</script>


<style scoped>

* {
  margin: 0;
  padding: 0;
}

body {
  box-sizing: border-box;
  overflow-x: hidden;
}

.navBar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0.75rem 1rem 0;
  padding: 0.85rem 1.1rem;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(44, 36, 64, 0.06);
}

.navBar h6,
.navBar p {
  margin: 0;
}

.navBar p {
  color: #7b748c;
  font-size: 0.78rem;
}

.nav-time {
  text-align: center;
}

.nav-meta {
  margin-top: 0.15rem;
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logout-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 10px;
  background: #fdecec;
  color: hsl(0, 80%, 47%);
  font-size: 1.2rem;
}

.menu-btn {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 12px;
  background: #f6f1fc;
  color: hsl(264, 39%, 40%);
  font-size: 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(36, 20, 63, 0.45);
  z-index: 2;
}

.rlogo {
  width: 50px;
  height: 50px;
  border-radius: 100%;
  margin: 10px;
}

.rName {
  font-size: 20px;
}

.user.bottom {
  margin-top: auto;
}

.user-img {
  width: 50px;
  border-radius: 100%;
  border: 1px solid #eee;
}

.user-img2 {
  width: 30px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #eee;
}

.sidebar ul li a.active {
  background: #fff;
  color: hsl(264, 39%, 40%);
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 76px;
  background: #24143f;
  padding: 0.6rem 0.4rem;
  transition: width 0.25s ease;
  display: flex;
  flex-direction: column;
  z-index: 3;
}

.top {
  height: 8%;
}

.userRoleContainer {
  height: 95%;
  overflow-x: hidden;
  overflow-y: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  margin-bottom: 20px;
}

.user {
  height: 8%;
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  margin: 1rem 0;
}

.sidebar.active ~ .main-content {
  left: 240px;
  width: calc(100% - 240px);
}

.sidebar.active {
  width: 240px;
}

.sidebar #btn {
  position: absolute;
  top: 0.3rem;
  left: 50%;
  /* color: #12171e;
  font-size: 1.2rem;
  line-height: 50px; */
  height: 50px;
  width: 50px;
  transform: translateX(-50%);
  cursor: pointer;
}

.sidebar.active #btn {
  /* left: 90%; */
  display: none;
}

.sidebar .top .logo {
  color: #fff;
  display: flex;
  height: 50px;
  width: 100%;
  align-items: center;
  pointer-events: none;
  opacity: 0;
}

.sidebar.active .top .logo {
  opacity: 1;
}

.top .logo i {
  font-size: 2rem;
  margin-right: 5px;
}

.user {
  display: flex;
  align-items: center;
  margin: 1rem 0;
}

.user p {
  color: #12171e;
  opacity: 1;
  margin-left: 1rem;
}

.bold {
  font-weight: 600;
}

.sidebar p {
  opacity: 0;
}

.sidebar.active p {
  opacity: 1;
}

.userLogOut {
  opacity: 0;
  margin-left: 20px;
  font-size: 30px;
  display: flex;
  justify-items: end;
  color: hsl(331, 100%, 50%);
}

.userLogOut2 {
  margin-left: 20px;
  font-size: 30px;
  display: flex;
  justify-items: end;
  color: hsl(331, 100%, 50%);
}

.sidebar.active .userLogOut {
  opacity: 1;
}

/* ===CHANGE THIS==== */
.sidebar ul li {
  position: relative;
  list-style-type: none;
  height: 50px;
  width: 90%;
  margin: 0.4rem auto;
  line-height: 30px;
}

.icon {
  font-size: 20px;
  width: 42px;
  height: 42px;
  line-height: 42px;
  text-align: center;
  border-radius: 12px;
}

.role-wrapper {
  display: flex;
  align-items: center;
}

.iconName {
  display: inline-block;
  vertical-align: middle;
  opacity: 0;
  margin-left: 10px;
}

.sidebar.active ul li a .iconName {
  opacity: 1;
  font-size: 15px;
}

.sidebar ul li a {
  width: 100%;
  min-height: 46px;
  color: #efe9f8;
  display: flex;
  align-items: center;
  text-decoration: none;
  border-radius: 12px;
  padding: 0 0.25rem;
}

.sidebar ul li a:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.sidebar ul li a i {
  text-align: center;
  height: 42px;
  min-width: 42px;
  border-radius: 12px;
  line-height: 42px;
}

.sidebar .nav-item {
  opacity: 0;
}

.sidebar.active .nav-item {
  opacity: 1;
}

.sidebar ul li .tooltip {
  background-color: #fff;
  position: absolute;
  left: 125px;
  top: 50%;
  transform: translate(-50%, -50%);
  box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
  border-radius: 0.6rem;
  padding: 0.4rem 1.2rem;
  line-height: 1.8rem;
  opacity: 0;
}

.sidebar ul li:hover .tooltip {
  opacity: 1;
  color: hsl(264, 39%, 51%);
}

.sidebar.active ul li .tooltip {
  display: none;
}

.main-content {
  position: relative;
  min-height: 100vh;
  top: 0;
  left: 76px;
  transition: all 0.25s ease;
  width: calc(100% - 76px);
  background: #f5f3f8;
}

@media (max-width: 991px) {
  .sidebar {
    width: 260px;
    transform: translateX(-105%);
    z-index: 4;
  }

  .sidebar.active {
    transform: translateX(0);
    width: 260px;
  }

  .sidebar.active ~ .main-content,
  .main-content {
    left: 0;
    width: 100%;
  }

  .sidebar #btn {
    display: none;
  }

  .sidebar .top .logo,
  .sidebar .iconName,
  .sidebar p {
    opacity: 1;
  }

  .sidebar ul li .tooltip {
    display: none;
  }

  .navBar {
    flex-wrap: wrap;
    margin: 0.5rem;
    gap: 0.65rem;
  }

  .nav-place {
    flex: 1 1 auto;
    min-width: 0;
  }

  .nav-time {
    flex: 1 1 100%;
    text-align: left;
  }

  .nav-user p,
  .nav-meta {
    display: none;
  }
}

@media (max-width: 575px) {
  .nav-time {
    display: none;
  }
}
</style>

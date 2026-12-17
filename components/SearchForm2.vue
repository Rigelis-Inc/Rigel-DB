<template>
  <div class="search-bar">
    <input type="text" @input="search" :placeholder="placeholder" />
    <button class="search-bar-btn" type="button" tabindex="-1" aria-label="Search">
      <i class="bx bx-search"></i>
    </button>
  </div>
</template>

<script>
  export default {
    props: {
      placeholder: {
        type: String,
        default: 'Search company...'
      },
  },

  methods: {
    search(e) {
      this.$emit('search', e.target.value);
    }
  }
}
</script>

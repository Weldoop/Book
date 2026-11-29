<script setup lang="ts">
useHead({ title: "Settings · Book" });
</script>

<template>
  <div class="page">
    <TopBar title="Settings" back="/" />
    <div class="scroll">
      <div class="sheet">
        <section class="card" aria-label="Reading and story settings">
          <SettingsList />
        </section>
        <p class="faint sheet-note">These choices are kept on this device.</p>
      </div>
    </div>
  </div>
</template>

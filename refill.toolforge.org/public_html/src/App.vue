<template>
  <div id="app">
    <v-app>
      <v-toolbar id="app-header" color="primary" elevation="4">
        <v-toolbar-title><a :href="$config.publicPath">{{ msg('appname') }}</a></v-toolbar-title>
        <v-spacer></v-spacer>

        <div class="hidden-sm-and-down">
          <v-btn id="help-btn" icon href="https://en.wikipedia.org/wiki/Wikipedia:ReFill">
            <v-icon>help</v-icon>
          </v-btn>
          <v-btn id="bug-report-btn" icon href="https://en.wikipedia.org/wiki/Wikipedia_talk:ReFill">
            <v-icon>bug_report</v-icon>
          </v-btn>
          <v-btn id="source-code-btn" icon href="https://github.com/curbsafecharmer/refill">
            <v-icon>code</v-icon>
          </v-btn>
        </div>
      </v-toolbar>

      <v-main>
        <v-container fluid class="d-flex">
          <v-row align="center">
            <router-view v-slot="{ Component }">
              <transition name="slide">
                <component :is="Component" />
              </transition>
            </router-view>
          </v-row>
        </v-container>
      </v-main>
    </v-app>
  </div>
</template>

<script>
export default {
  name: 'app',
  data () {
    return {
    }
  }
}
</script>

<style lang="scss">
.nl {
  color: inherit !important;
  text-decoration: none !important;
}
.v-main {
  display: flex;
}
h1, h2 {
  margin: 0;
}
.v-card-text {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.v-card-text .v-field {
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}
.v-toolbar-title a {
  color: white !important;
  text-decoration: none !important;
}
</style>

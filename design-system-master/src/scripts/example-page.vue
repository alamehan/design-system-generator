<!--
  E-Systems Design System — sample page (auto-created by the installer).

  A living smoke test shaped like a real product. This recruitment dashboard
  exercises every part of the design system — all 27 Vue kit components, the
  type ramp, color/spacing/shadow tokens, Tabler icons, and every shipped asset
  category (characters, option-menu illustrations, custom icons). If this page
  renders and behaves correctly, your setup is production-ready.

  Route: /design-system-example   ·   Safe to delete this file anytime.
  Hand-tested by the design system author — Raihan Allaam (@alamehan), UI/UX Designer at ITS.

  v2 (Fase 3): this file now contains 13 pages in one component - the benchmark
  dashboard plus 12 spec-true pages rebuilt from the real e-systems screens
  (design-system/catalog/components/page-01..page-12.json). Navigate with the
  round FAB at the bottom-left (EDropdownMenu). Pages 7-10 open as fullscreen
  EModal, pages 11-12 as a wide EPanel over the dashboard; pages 1-6 swap
  in-flow via v-if. All page state lives in this one component.

  Conventions this page follows (copy them):
  · Text sizing comes from the SPECS (design-system/catalog/components/*.json):
      component text = the exact text-styles token in its spec. From the specs:
      table headers & row cells = ts-*-body-md (14, NOT label-sm) · status chips
      have ONE size (bold body-md) · panel/modal titles = ts-bold-title-md (18).
      Free-form text: page title = ts-bold-title-lg · section = ts-bold-title-md ·
      card header = ts-bold-body-lg · default = ts-*-body-md (the 14px baseline)
      · fine print/captions ONLY = ts-*-body-sm / ts-*-label-sm.
  · Icons: write the FULL class as a literal (e.g. __TWPFX__i-tabler-briefcase). Tailwind
    cannot see class names built by string concatenation at runtime, so icons stored
    in data use complete class strings — never concatenate the icon name at runtime.
  · layout: "dashboard" renders this page inside your repo's existing shell. The
    installer removes that line automatically when the repo has no layouts/dashboard.vue.
  · Only shipped illustration variants are referenced (see the catalog's "Files:" lines).
  · The <style> block holds motion only — all color/spacing/type come from tokens.
  · Before building real pages, read design-system/catalog/catalog.md (see CLAUDE.md).
-->
<template>
  <div class="__TWPFX__min-h-screen __TWPFX__bg-system-surface-soft">
    <!-- ================= Page 0 - Benchmark dashboard (v1.4 sample, unchanged) ================= -->
    <div v-if="viewId === 0 || viewId >= 11" class="__TWPFX__p-3xl">
    <div class="__TWPFX__mx-auto __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-xxl" style="max-width: 1180px">
      <!-- Breadcrumb -->
      <e-breadcrumb :items="[{ label: 'Home' }, { label: 'Recruitment' }, { label: 'Dashboard' }]" />

      <!-- Page header -->
      <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__justify-between __TWPFX__gap-lg __TWPFX__flex-wrap">
        <div>
          <h1 class="ts-bold-title-lg __TWPFX__text-system-text-head __TWPFX__mb-3xs">Recruitment Dashboard</h1>
          <p class="ts-regular-body-md __TWPFX__text-system-text-mute">Track open roles, applicants, and hiring progress across every team.</p>
        </div>
        <div class="__TWPFX__flex __TWPFX__gap-md">
          <e-button type="Outlined" @click="notify('Info', 'Export started', 'Your report will be ready in a moment. (Demo action)')">
            <template #left><span class="__TWPFX__i-tabler-download" aria-hidden="true" /></template>
            Export
          </e-button>
          <e-button type="Filled" @click="showAddModal = true">
            <template #left><span class="__TWPFX__i-tabler-plus" aria-hidden="true" /></template>
            Add Candidate
          </e-button>
        </div>
      </div>

      <!-- Welcome banner — white card with a brand accent tile so the illustration reads clearly -->
      <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-xl __TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
        <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-lg">
          <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 44px; height: 44px; flex: none">
            <span class="__TWPFX__i-tabler-rocket __TWPFX__text-brand-brand" style="font-size: 24px" aria-hidden="true" />
          </span>
          <div>
            <p class="ts-bold-title-md __TWPFX__text-system-text-head __TWPFX__mb-3xs">Your design system is live</p>
            <p class="ts-regular-body-md __TWPFX__text-system-text-body" style="max-width: 640px">
              Every color, component, icon, and illustration on this page ships straight from the E-Systems design system —
              nothing here is hand-styled. Click around: rows open a side panel, destructive actions ask for confirmation,
              and the Documents tab accepts real file uploads.
            </p>
          </div>
        </div>
        <img :src="illos.welcome" alt="" style="width: 104px; height: 104px; flex: none" />
      </div>

      <!-- Reminder (dismissible toast, animated) -->
      <transition name="es-fade">
        <e-toast
          v-if="showReminder"
          type="Warning"
          title="Offers expiring soon"
          description="3 offers will expire within 2 days — follow up before Friday."
          @close="showReminder = false"
        >
          <template #icon><span class="__TWPFX__i-tabler-alert-triangle" aria-hidden="true" /></template>
        </e-toast>
      </transition>

      <!-- KPI cards (clickable) -->
      <div class="__TWPFX__grid esx-rgrid4 __TWPFX__gap-lg" style="grid-template-columns: repeat(4, 1fr)">
        <button
          v-for="kpi in kpis"
          :key="kpi.label"
          type="button"
          class="__TWPFX__flex __TWPFX__flex-col __TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl hover:__TWPFX__shadow-Smooth"
          style="cursor: pointer; text-align: left"
          @click="notify('Info', kpi.label, 'KPI drill-down is a demo action — wire it to your real report.')"
        >
          <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__mb-lg">
            <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 40px; height: 40px">
              <span :class="kpi.icon" class="__TWPFX__text-brand-brand" style="font-size: 20px" aria-hidden="true" />
            </span>
            <e-status-chip :type="kpi.trendType" :label="kpi.trend" />
          </span>
          <span class="ts-bold-title-lg __TWPFX__text-system-text-head __TWPFX__block">{{ kpi.value }}</span>
          <span class="ts-regular-body-sm __TWPFX__text-system-text-mute __TWPFX__block __TWPFX__mt-3xs">{{ kpi.label }}</span>
        </button>
      </div>

      <!-- Tabs -->
      <e-tabs v-model="activeTab" :items="tabs" variant="underline" />

      <!-- ============================ Overview ============================ -->
      <div v-if="activeTab === 0" class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-xxl">
        <!-- Quick actions (option-menu illustrations) -->
        <div class="__TWPFX__grid esx-rgrid4 __TWPFX__gap-lg" style="grid-template-columns: repeat(4, 1fr)">
          <button
            v-for="qa in quickActions"
            :key="qa.label"
            type="button"
            class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-lg hover:__TWPFX__shadow-Smooth"
            style="cursor: pointer; text-align: left"
            @click="notify('Brand', qa.label, 'This quick action is a demo — connect it to your real workflow.')"
          >
            <img :src="qa.img" alt="" style="width: 44px; height: 44px; flex: none" />
            <span style="min-width: 0">
              <span class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__block">{{ qa.label }}</span>
              <span class="ts-regular-body-sm __TWPFX__text-system-text-mute __TWPFX__block">{{ qa.desc }}</span>
            </span>
          </button>
        </div>

        <!-- Main grid: candidate table (2fr) + side widgets (1fr) -->
        <div class="__TWPFX__grid esx-main-grid __TWPFX__gap-xxl" style="grid-template-columns: 2fr 1fr; align-items: start">
          <!-- Candidate table -->
          <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
            <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap __TWPFX__mb-lg">
              <p class="ts-bold-body-lg __TWPFX__text-system-text-head">Candidates</p>
              <div style="width: 220px">
                <e-input v-model="searchQuery" type="search" placeholder="Search candidates or roles">
                  <template #left><span class="__TWPFX__i-tabler-search" aria-hidden="true" /></template>
                </e-input>
              </div>
            </div>
            <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap __TWPFX__mb-lg">
              <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm __TWPFX__flex-wrap">
                <e-chip v-for="f in activeFilters" :key="f.id" variant="Neutral" closable @close="removeFilter(f.id)">{{ f.label }}</e-chip>
                <e-icon-button type="Tonal" label="More filters" @click="notify('Info', 'Filters', 'The filter drawer is a demo action.')"><span class="__TWPFX__i-tabler-filter-search" aria-hidden="true" /></e-icon-button>
              </div>
              <e-switch v-model="showArchived" label="Show archived" />
            </div>

            <div style="overflow-x: auto">
              <table class="__TWPFX__w-full" style="border-collapse: collapse">
                <thead>
                  <tr class="__TWPFX__bg-system-surface-strong __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft">
                    <th class="__TWPFX__p-sm" style="text-align: left; width: 32px"><e-checkbox :value="allSelected" @input="toggleSelectAll" /></th>
                    <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Candidate</th>
                    <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Department</th>
                    <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Applied</th>
                    <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Match</th>
                    <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Status</th>
                    <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <!-- Row click opens the detail panel on the right -->
                  <tr
                    v-for="c in pagedCandidates"
                    :key="c.id"
                    class="__TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft hover:__TWPFX__bg-system-surface-soft"
                    style="cursor: pointer"
                    @click="openPanel(c)"
                  >
                    <td class="__TWPFX__px-md __TWPFX__py-xl" @click.stop><e-checkbox :value="selectedIds.includes(c.id)" @input="toggleRow(c.id)" /></td>
                    <td class="__TWPFX__px-md __TWPFX__py-xl">
                      <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
                        <e-avatar :name="c.name" size="sm" />
                        <div>
                          <p class="ts-bold-body-md __TWPFX__text-system-text-head">{{ c.name }}</p>
                          <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">{{ c.role }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="ts-regular-body-md __TWPFX__text-system-text-head __TWPFX__px-md __TWPFX__py-xl">{{ c.dept }}</td>
                    <td class="ts-regular-body-md __TWPFX__text-system-text-head __TWPFX__px-md __TWPFX__py-xl">{{ c.applied }}</td>
                    <td class="__TWPFX__px-md __TWPFX__py-xl"><e-chip variant="Colored">{{ c.score }}%</e-chip></td>
                    <td class="__TWPFX__px-md __TWPFX__py-xl"><e-status-chip :type="c.statusType" :label="c.status" /></td>
                    <td class="__TWPFX__px-md __TWPFX__py-xl" style="text-align: right" @click.stop>
                      <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-end __TWPFX__gap-3xs">
                        <e-icon-button type="Outlined" label="View details" @click="openPanel(c)"><span class="__TWPFX__i-tabler-eye" aria-hidden="true" /></e-icon-button>
                        <e-icon-button type="Outlined" label="Delete" @click="askDeleteCandidate(c)"><span class="__TWPFX__i-tabler-trash" aria-hidden="true" /></e-icon-button>
                      </div>
                    </td>
                  </tr>
                  <!-- Empty state (character illustration) -->
                  <tr v-if="!pagedCandidates.length">
                    <td colspan="7" class="__TWPFX__p-xxl">
                      <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-md">
                        <img :src="illos.emptySearch" alt="" style="width: 96px; height: 96px" />
                        <p class="ts-bold-body-md __TWPFX__text-system-text-head">No candidates found</p>
                        <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Try a different keyword or clear your search.</p>
                        <e-button type="Ghost" @click="searchQuery = ''">Clear search</e-button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="__TWPFX__mt-lg">
              <e-pagination v-model="currentPage" :pages="totalPages" :total-items="filteredCandidates.length" :items-per-page="perPage" />
            </div>
          </div>

          <!-- Side widgets -->
          <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-xxl">
            <!-- AI matching (custom icon) -->
            <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
              <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__mb-lg">
                <img :src="illos.matching" alt="" style="width: 40px; height: 40px; flex: none" />
                <div>
                  <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-3xs">AI Candidate Matching</p>
                  <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">5 new candidates closely match your open Backend Engineer role.</p>
                </div>
              </div>
              <e-button type="Tonal" block @click="notify('Brand', 'AI Matching', 'Match review is a demo action.')">
                <template #left><span class="__TWPFX__i-tabler-sparkles" aria-hidden="true" /></template>
                Review matches
              </e-button>
            </div>

            <!-- Today's interviews -->
            <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
              <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-lg">Today's Interviews</p>
              <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg">
                <div v-for="(iv, i) in interviews" :key="i" class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-sm">
                  <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
                    <e-avatar :name="iv.name" size="sm" />
                    <div>
                      <p class="ts-bold-body-md __TWPFX__text-system-text-head">{{ iv.name }}</p>
                      <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">{{ iv.role }} · {{ iv.time }}</p>
                    </div>
                  </div>
                  <e-status-chip :type="iv.statusType" :label="iv.status" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent activity (full width, 2 columns to balance the row above) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
          <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-lg">Recent Activity</p>
          <div class="__TWPFX__grid esx-two-col __TWPFX__gap-lg" style="grid-template-columns: repeat(2, 1fr)">
            <div v-for="(a, i) in activity" :key="i" class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-sm">
              <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-full" style="width: 30px; height: 30px; flex: none">
                <span :class="a.icon" class="__TWPFX__text-brand-brand" style="font-size: 15px" aria-hidden="true" />
              </span>
              <div>
                <p class="ts-regular-body-sm __TWPFX__text-system-text-body">{{ a.text }}</p>
                <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">{{ a.time }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ============================ Documents ============================ -->
      <div v-if="activeTab === 1" class="__TWPFX__grid esx-two-col __TWPFX__gap-xxl" style="grid-template-columns: 1fr 1fr; align-items: start">
        <!-- Upload zone -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
          <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-lg">Upload Documents</p>
          <button
            type="button"
            class="__TWPFX__w-full __TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-md __TWPFX__border __TWPFX__border-dashed __TWPFX__border-system-border-strong __TWPFX__rounded-lg __TWPFX__bg-system-surface-soft __TWPFX__p-3xl hover:__TWPFX__shadow-Smooth"
            style="cursor: pointer"
            @click="$refs.fileInput.click()"
            @dragover.prevent
            @drop.prevent="onDrop"
          >
            <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-full" style="width: 48px; height: 48px">
              <span class="__TWPFX__i-tabler-cloud-upload __TWPFX__text-brand-brand" style="font-size: 24px" aria-hidden="true" />
            </span>
            <span class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__block">Click to upload <span class="ts-regular-body-md __TWPFX__text-system-text-mute">or drag and drop</span></span>
            <span class="ts-regular-body-sm __TWPFX__text-system-text-mute __TWPFX__block">PDF, DOC, XLS, PNG, JPG, ZIP — this demo lists them locally, nothing is sent anywhere</span>
          </button>
          <input ref="fileInput" type="file" multiple style="display: none" @change="onFilesPicked" />
        </div>

        <!-- Document list (custom filetype icons) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
          <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-lg">Candidate Documents</p>
          <div v-if="documents.length" class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-md">
            <div v-for="(doc, i) in documents" :key="doc.name + i" class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-sm">
              <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm" style="min-width: 0">
                <img :src="docIcon(doc.name)" alt="" style="width: 28px; height: 28px; flex: none" />
                <div style="min-width: 0">
                  <p class="ts-bold-body-md __TWPFX__text-system-text-head" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ doc.name }}</p>
                  <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">{{ doc.meta }}</p>
                </div>
              </div>
              <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-3xs">
                <e-icon-button type="Ghost" label="Download" @click="notify('Info', 'Download', doc.name + ' — demo action.')"><span class="__TWPFX__i-tabler-download" aria-hidden="true" /></e-icon-button>
                <e-icon-button type="Ghost" label="Remove" @click="askDeleteDocument(i)"><span class="__TWPFX__i-tabler-trash" aria-hidden="true" /></e-icon-button>
              </div>
            </div>
          </div>
          <div v-else class="__TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-md __TWPFX__p-xxl">
            <img :src="illos.emptyDocs" alt="" style="width: 64px; height: 64px" />
            <p class="ts-bold-body-md __TWPFX__text-system-text-head">No documents yet</p>
            <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Files you upload will appear here.</p>
          </div>
        </div>
      </div>

      <!-- ============================ Reports ============================ -->
      <div v-if="activeTab === 2" class="__TWPFX__grid esx-main-grid __TWPFX__gap-xxl" style="grid-template-columns: 2fr 1fr; align-items: start">
        <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-xxl">
          <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
            <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-lg">This Month at a Glance</p>
            <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-md">
              <div
                v-for="m in reportMetrics"
                :key="m.label"
                class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__py-sm __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft"
              >
                <p class="ts-regular-body-md __TWPFX__text-system-text-body">{{ m.label }}</p>
                <p class="ts-bold-body-md __TWPFX__text-system-text-head">{{ m.value }}</p>
              </div>
            </div>
          </div>

          <!-- Saved reports empty state (option-menu illustration) -->
          <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-md __TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xxl">
            <img :src="illos.emptyData" alt="" style="width: 64px; height: 64px" />
            <p class="ts-bold-body-md __TWPFX__text-system-text-head">No saved reports yet</p>
            <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Build a custom report and it will show up here.</p>
            <e-button type="Outlined" @click="notify('Info', 'Report builder', 'The report builder is a demo action.')">
              <template #left><span class="__TWPFX__i-tabler-plus" aria-hidden="true" /></template>
              Create report
            </e-button>
          </div>
        </div>

        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
          <p class="ts-bold-body-lg __TWPFX__text-system-text-head __TWPFX__mb-lg">Weekly Summary Note</p>
          <e-textarea
            v-model="weeklyNote"
            placeholder="Write a short summary for the team..."
            :rows="6"
            helper="Visible to the recruitment team only."
            class="__TWPFX__mb-md"
          />
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-button type="Tonal" @click="noteSaved = true">
              <template #left><span class="__TWPFX__i-tabler-check" aria-hidden="true" /></template>
              Save Note
            </e-button>
            <span v-if="noteSaved" class="ts-regular-label-sm __TWPFX__text-semantic-success-strong">Saved</span>
          </div>
        </div>
      </div>

      <!-- Author credit (character illustration) -->
      <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-lg __TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-lg __TWPFX__p-xl">
        <img :src="illos.approved" alt="" style="width: 72px; height: 72px; flex: none" />
        <div>
          <p class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__mb-3xs">Hand-tested by the design system author</p>
          <p class="ts-regular-body-sm __TWPFX__text-system-text-body">
            This sample was designed and personally tested by <strong>Raihan Allaam</strong> (@alamehan), UI/UX Designer at ITS.
            It exercises all 27 Vue kit components, the token vocabulary, Tabler icons, and every shipped asset category.
            Next step: read <code>design-system/catalog/catalog.md</code> and build real pages with these tokens only. This file is safe to delete.
          </p>
        </div>
      </div>
    </div>

    </div>

      <!-- ================= Page 1 - Candidate Pipeline (spec page-01) ================= -->
      <div v-if="viewId === 1">
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-md __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-lg __TWPFX__flex-wrap">
          <div>
            <h1 class="ts-bold-title-md __TWPFX__text-system-text-head">Candidate Pipeline</h1>
            <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">REQ-004 - Backend Engineer - PT Huawei Device</p>
          </div>
          <div class="__TWPFX__flex __TWPFX__gap-md">
            <e-button type="Outlined" @click="notify('Info', 'Export started', 'Pipeline report demo action.')"><template #left><span class="__TWPFX__i-tabler-download" aria-hidden="true" /></template>Export</e-button>
            <e-button type="Filled" @click="showAddModal = true"><template #left><span class="__TWPFX__i-tabler-plus" aria-hidden="true" /></template>Add Candidate</e-button>
          </div>
        </div>
        <!-- pipeline-stepper (custom element per spec page-01: arrow ribbon; active brand-surface-strong, done brand-surface-soft) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-md">
          <div class="__TWPFX__flex __TWPFX__bg-system-surface-soft __TWPFX__rounded-md __TWPFX__p-sm" style="gap: 2px; overflow-x: auto">
            <button
              v-for="(st, si) in p1.stages"
              :key="st"
              type="button"
              class="esx-arrow __TWPFX__flex __TWPFX__flex-col __TWPFX__justify-center"
              :class="[si === 0 ? 'esx-arrow--first' : '', si === p1.stages.length - 1 ? 'esx-arrow--last' : '', si < p1.active ? '__TWPFX__bg-brand-brand-surface-soft' : si === p1.active ? '__TWPFX__bg-brand-brand-surface-strong' : '__TWPFX__bg-neutral-pure-white']"
              style="flex: 1 1 0; min-width: 128px; cursor: pointer; text-align: left"
              @click="p1.active = si"
            >
              <span class="ts-bold-label-sm __TWPFX__text-system-text-head __TWPFX__block">{{ si + 1 }}</span>
              <span class="ts-regular-label-sm __TWPFX__text-system-text-body __TWPFX__block">{{ st }}</span>
            </button>
          </div>
        </div>
        <!-- table-action-bar (custom element per spec page-01) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-lg __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap">
          <div style="width: 260px"><e-input v-model="p1.q" variant="search" placeholder="Search candidates" /></div>
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-pagination v-model="p1.page" :pages="p1Pages" compact :total-items="p1Rows.length" :items-per-page="p1.perPage" />
            <e-icon-button type="Outlined" label="Export table" @click="notify('Info', 'Export', 'Demo action.')"><span class="__TWPFX__i-tabler-file-export" aria-hidden="true" /></e-icon-button>
          </div>
        </div>
        <!-- data-table (layout-09/10/11) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__p-xxl">
          <e-data-table aria-label="Pipeline candidates" :empty="!p1Paged.length">
            <template #columns>
              <e-table-column type="OnlyCheckbox" :checked="p1AllSelected" @change="p1ToggleAll" />
              <e-table-column type="TitleAndSort" label="Name" :sort-dir="p1.sort" @sort="p1SortToggle" :width="220" />
              <e-table-column type="OnlyTitle" label="Department" :width="140" />
              <e-table-column type="OnlyTitle" label="Applied" :width="120" />
              <e-table-column type="OnlyTitle" label="Stage" :width="130" />
              <e-table-column type="OnlyTitle" label="Match" :width="100" />
              <e-table-column type="OnlyTitle" label="Action" :width="110" />
            </template>
            <tr v-for="c in p1Paged" :key="'p1-' + c.id" :class="{ 'is-selected': selectedIds.includes(c.id) }">
              <e-table-row type="OnlyCheckbox" :value="selectedIds.includes(c.id)" @change="toggleRow(c.id)" />
              <e-table-row type="TextMulti" :value="[c.name, c.role]" />
              <e-table-row type="TextOnly" :value="c.dept" />
              <e-table-row type="TextOnly" :value="c.applied" />
              <e-table-row type="ChipStatus" :value="{ type: c.statusType, label: c.status }" />
              <e-table-row type="ReplaceMe"><e-chip variant="Colored">{{ c.score }}%</e-chip></e-table-row>
              <e-table-row type="ActionIcons">
                <e-icon-button type="Outlined" label="View details" @click="openPanel(c)"><span class="__TWPFX__i-tabler-eye" aria-hidden="true" /></e-icon-button>
                <e-icon-button type="Outlined" label="Delete" @click="askDeleteCandidate(c)"><span class="__TWPFX__i-tabler-trash" aria-hidden="true" /></e-icon-button>
              </e-table-row>
            </tr>
            <template #footer>
              <e-pagination v-model="p1.page" :pages="p1Pages" :total-items="p1Rows.length" :items-per-page="p1.perPage" />
            </template>
          </e-data-table>
        </div>
      </div>

      <!-- ================= Page 2 - Candidate List (spec page-02) ================= -->
      <div v-if="viewId === 2">
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-md __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-lg __TWPFX__flex-wrap">
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-custom-button label="Requisitions" @click="go(1)"><template #left><span class="__TWPFX__i-tabler-chevron-left" aria-hidden="true" /></template></e-custom-button>
            <div>
              <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
                <span class="ts-bold-body-lg __TWPFX__text-system-text-head">REQ-004</span>
                <e-status-chip type="Brand" label="Active" />
              </div>
              <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Recruitment / Requisitions / REQ-004 / Candidates</p>
            </div>
          </div>
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-lg __TWPFX__flex-wrap">
            <e-info-block label="Total Candidates" :value="String(p2.rows.length)" />
            <e-info-block label="Progress" value="40%" />
            <e-button type="Outlined" @click="notify('Info', 'Close Request', 'Demo action.')">Close Request</e-button>
            <e-button type="Filled" @click="notify('Info', 'Export Resources', 'Demo action.')">Export Resources</e-button>
            <e-icon-button type="Ghost" label="More options"><span class="__TWPFX__i-tabler-dots-vertical" aria-hidden="true" /></e-icon-button>
          </div>
        </div>
        <!-- table-filter-bar (custom element per spec page-02) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-md __TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__flex-wrap">
          <div style="width: 280px"><e-input v-model="p2.q" variant="search" placeholder="Search / name / phone / email" /></div>
          <div class="__TWPFX__flex __TWPFX__gap-md __TWPFX__flex-wrap" style="flex: 1; justify-content: flex-end">
            <div v-for="f in p2.dropdowns" :key="f" style="width: 172px"><e-input variant="dropdown" :placeholder="f" @click="p2AddFilter(f)" /></div>
          </div>
        </div>
        <!-- filter-active-row (conditional per spec page-02: brand.accent-surface-soft) -->
        <div v-if="p2.filters.length" class="__TWPFX__bg-brand-accent-surface-soft __TWPFX__px-lg __TWPFX__py-sm __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md">
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm __TWPFX__flex-wrap">
            <e-chip v-for="(f, fi) in p2.filters" :key="f" variant="Colored" closable @close="p2.filters.splice(fi, 1)">{{ f }}</e-chip>
          </div>
          <e-button type="Ghost" @click="p2.filters = []">Clear All</e-button>
        </div>
        <!-- data-table with journey-status-cells custom element per row -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__p-xxl">
          <e-data-table aria-label="Requisition candidates" :empty="!p2Rows.length">
            <template #columns>
              <e-table-column type="OnlyCheckbox" :checked="p2AllSelected" @change="p2ToggleAll" />
              <e-table-column type="OnlyTitle" label="ID" :width="90" />
              <e-table-column type="TitleAndSort" label="Name" :sort-dir="p2.sort" @sort="p2SortToggle" :width="200" />
              <e-table-column type="TitleAndSort" label="Onboarding Status" :width="170" />
              <e-table-column type="OnlyTitle" label="Pre-Boarding Journey" :width="420" />
              <e-table-column type="OnlyTitle" label="Last Activity" :width="120" />
              <e-table-column type="OnlyTitle" label="Action" :width="80" />
            </template>
            <tr v-for="r in p2Rows" :key="r.id" :class="{ 'is-selected': p2.sel.includes(r.id) }">
              <e-table-row type="OnlyCheckbox" :value="p2.sel.includes(r.id)" @change="p2ToggleRow(r.id)" />
              <e-table-row type="TextOnly" :value="r.id" />
              <e-table-row type="TextMulti" :value="[r.name, r.contact]" />
              <e-table-row type="ChipStatus" :value="r.onboarding" />
              <!-- journey-status-cells: three tinted sub-cells (spec page-02 fix; classes are full literals in data) -->
              <e-table-row type="ReplaceMe">
                <span class="__TWPFX__grid __TWPFX__gap-3xs" style="grid-template-columns: repeat(3, minmax(120px, 1fr))">
                  <span v-for="jc in r.journey" :key="jc.stage" class="__TWPFX__rounded-md __TWPFX__px-md __TWPFX__py-sm __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-sm" :class="jc.cls">
                    <span style="min-width: 0">
                      <span class="ts-bold-label-sm __TWPFX__block" style="opacity: 0.75">{{ jc.stage }}</span>
                      <span class="ts-bold-body-sm __TWPFX__block">{{ jc.status }}</span>
                    </span>
                    <span :class="jc.icon" aria-hidden="true" />
                  </span>
                </span>
              </e-table-row>
              <e-table-row type="TextOnly" :value="r.last" />
              <e-table-row type="ActionDropdown">
                <e-dropdown-menu :value="p2.menuFor === r.id" :items="p2.rowMenu" placement="bottom-end" @input="v => (p2.menuFor = v ? r.id : null)" @select="p2RowAction($event, r)">
                  <e-icon-button type="Ghost" label="Row actions"><span class="__TWPFX__i-tabler-dots-vertical" aria-hidden="true" /></e-icon-button>
                </e-dropdown-menu>
              </e-table-row>
            </tr>
            <template #footer>
              <e-pagination v-model="p2.page" :pages="1" :total-items="p2Rows.length" :items-per-page="10" />
            </template>
          </e-data-table>
        </div>
      </div>

      <!-- ================= Pages 3 & 4 - Create Offer wizard (specs page-03 / page-04, shared shell) ================= -->
      <div v-if="viewId === 3 || viewId === 4">
        <!-- wizard-page-header (custom element: title + Save As Draft + error-surface close) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-xxl __TWPFX__py-md __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-lg">
          <p class="ts-bold-body-lg __TWPFX__text-system-text-head">Create Offer</p>
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-button type="Tonal" @click="notify('Success', 'Draft saved', 'Your offer draft is stored. (Demo action)')">Save As Draft</e-button>
            <button type="button" class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-semantic-error-surface-soft __TWPFX__text-semantic-error __TWPFX__rounded-md" style="width: 36px; height: 36px; cursor: pointer" aria-label="Close wizard" @click="go(0)">
              <span class="__TWPFX__i-tabler-x" aria-hidden="true" />
            </button>
          </div>
        </div>
        <!-- wizard-body: 280px step navigator + form content on surface-strong -->
        <div class="esx-wizard">
          <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-r __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-xxl __TWPFX__py-lg">
            <button v-for="(s, si) in wiz.steps" :key="s" type="button" class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__py-md __TWPFX__w-full" style="cursor: pointer; text-align: left" @click="wizGo(si + 1)">
              <span
                class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__rounded-full ts-bold-body-sm"
                style="width: 28px; height: 28px; flex: none"
                :class="wiz.step === si + 1 ? '__TWPFX__bg-brand-brand __TWPFX__text-neutral-pure-white' : wiz.step > si + 1 ? '__TWPFX__bg-brand-brand-surface-soft __TWPFX__text-brand-brand' : '__TWPFX__bg-system-surface-strong __TWPFX__text-system-text-mute'"
              >
                <span v-if="wiz.step > si + 1" class="__TWPFX__i-tabler-check" aria-hidden="true" />
                <span v-else>{{ si + 1 }}</span>
              </span>
              <span :class="wiz.step === si + 1 ? 'ts-bold-body-md __TWPFX__text-brand-brand' : 'ts-regular-body-md __TWPFX__text-system-text-mute'">{{ s }}</span>
            </button>
          </div>
          <div class="__TWPFX__bg-system-surface-strong __TWPFX__px-xxl __TWPFX__py-lg __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg">
            <!-- Step 1: Offer Setup (spec page-03) -->
            <template v-if="wiz.step === 1">
              <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-xxl">
                <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__mb-lg">
                  <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 40px; height: 40px; flex: none"><span class="__TWPFX__i-tabler-briefcase __TWPFX__text-brand-brand" style="font-size: 20px" aria-hidden="true" /></span>
                  <div>
                    <p class="ts-bold-title-md __TWPFX__text-system-text-head">Offer Setup</p>
                    <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Set the position and placement details</p>
                  </div>
                </div>
                <div class="__TWPFX__grid __TWPFX__gap-lg esx-two-col" style="grid-template-columns: 1fr 1fr">
                  <e-dropdown-menu class="esx-dd" :value="wiz.menu === 'customer'" type="DropdownList" :items="wiz.customers" @input="v => (wiz.menu = v ? 'customer' : null)" @select="wiz.customer = $event.label">
                    <e-input :value="wiz.customer" variant="dropdown" label="Customer" placeholder="Select Customer" required />
                  </e-dropdown-menu>
                  <e-input v-model="wiz.position" label="Position" placeholder="e.g. Project Manager" required />
                  <e-input v-model="wiz.department" label="Department" placeholder="e.g. IT Solutions" />
                  <e-dropdown-menu class="esx-dd" :value="wiz.menu === 'site'" type="DropdownList" :items="wiz.sites" @input="v => (wiz.menu = v ? 'site' : null)" @select="wiz.site = $event.label">
                    <e-input :value="wiz.site" variant="dropdown" label="Site Location" placeholder="Select Site Location" />
                  </e-dropdown-menu>
                </div>
              </div>
              <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-xxl">
                <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__mb-lg">
                  <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 40px; height: 40px; flex: none"><span class="__TWPFX__i-tabler-file-invoice __TWPFX__text-brand-brand" style="font-size: 20px" aria-hidden="true" /></span>
                  <div>
                    <p class="ts-bold-title-md __TWPFX__text-system-text-head">Contract Details</p>
                    <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Set the employment terms and schedule</p>
                  </div>
                </div>
                <!-- contract-type-cards (custom element: radio-behavior card grid) -->
                <div class="__TWPFX__grid __TWPFX__gap-lg esx-rgrid4" style="grid-template-columns: repeat(4, 1fr)">
                  <button
                    v-for="ct in wiz.contractTypes"
                    :key="ct.id"
                    type="button"
                    class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-sm __TWPFX__border __TWPFX__border-solid __TWPFX__rounded-md __TWPFX__p-lg"
                    style="cursor: pointer; text-align: left"
                    :class="wiz.contractType === ct.id ? '__TWPFX__border-brand-brand __TWPFX__bg-brand-brand-surface-soft' : '__TWPFX__border-system-border-soft __TWPFX__bg-neutral-pure-white'"
                    @click="wiz.contractType = ct.id"
                  >
                    <span class="ts-bold-body-md __TWPFX__text-system-text-head">{{ ct.label }}</span>
                    <span class="ts-regular-body-sm __TWPFX__text-system-text-mute">{{ ct.desc }}</span>
                  </button>
                </div>
              </div>
            </template>
            <!-- Step 2: Salary & Income (spec page-04) -->
            <template v-else>
              <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-xxl">
                <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__mb-lg">
                  <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 40px; height: 40px; flex: none"><span class="__TWPFX__i-tabler-cash __TWPFX__text-brand-brand" style="font-size: 20px" aria-hidden="true" /></span>
                  <div>
                    <p class="ts-bold-title-md __TWPFX__text-system-text-head">Salary & Income</p>
                    <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Set the base salary and payment schedule</p>
                  </div>
                </div>
                <div class="__TWPFX__mb-lg"><e-tabs v-model="wiz.salaryTab" :items="[{ label: 'Salary Details' }, { label: 'Currency Settings' }]" variant="underline" /></div>
                <div v-if="wiz.salaryTab === 0" class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg">
                  <div class="__TWPFX__grid __TWPFX__gap-lg esx-grid3" style="grid-template-columns: repeat(3, 1fr)">
                    <e-dropdown-menu class="esx-dd" :value="wiz.menu === 'currency'" type="DropdownList" :items="wiz.currencies" @input="v => (wiz.menu = v ? 'currency' : null)" @select="wiz.currency = $event.label">
                      <e-input :value="wiz.currency" variant="dropdown" label="Currency" placeholder="Select Currency" />
                    </e-dropdown-menu>
                    <e-input v-model="wiz.salary" type="number" label="Basic Salary" placeholder="e.g. 10000000" />
                    <e-dropdown-menu class="esx-dd" :value="wiz.menu === 'wage'" type="DropdownList" :items="wiz.wageTypes" @input="v => (wiz.menu = v ? 'wage' : null)" @select="wiz.wageType = $event.label">
                      <e-input :value="wiz.wageType" variant="dropdown" label="Wage Type" placeholder="Select Wage Type" />
                    </e-dropdown-menu>
                  </div>
                  <div class="__TWPFX__grid __TWPFX__gap-lg esx-two-col" style="grid-template-columns: 1fr 1fr">
                    <e-input v-model="wiz.days" type="number" label="Number Days / Total of Working Days" placeholder="e.g. 7" />
                    <e-input v-model="wiz.payday" label="Payday Date" placeholder="e.g. 25" />
                  </div>
                </div>
                <div v-else><e-checkbox v-model="wiz.currencyConv" label="Apply Currency Conversion" /></div>
              </div>
              <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-xxl">
                <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__mb-lg">
                  <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 40px; height: 40px; flex: none"><span class="__TWPFX__i-tabler-gift __TWPFX__text-brand-brand" style="font-size: 20px" aria-hidden="true" /></span>
                  <div>
                    <p class="ts-bold-title-md __TWPFX__text-system-text-head">Allowance</p>
                    <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Add some benefits and recurring allowances</p>
                  </div>
                </div>
                <!-- allowance-table (custom element: inline editable rows, delete icon semantic.error) -->
                <div style="overflow-x: auto">
                  <table class="__TWPFX__w-full" style="border-collapse: collapse">
                    <thead>
                      <tr class="__TWPFX__bg-system-surface-strong __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft">
                        <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left; width: 44px">No</th>
                        <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Allowance Label</th>
                        <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Allowance Type</th>
                        <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Amount</th>
                        <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left">Description</th>
                        <th class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__p-sm" style="text-align: left; width: 60px">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(al, ai) in wiz.allowances" :key="'al-' + ai" class="__TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft">
                        <td class="ts-regular-body-md __TWPFX__text-system-text-body __TWPFX__px-sm __TWPFX__py-md">{{ ai + 1 }}</td>
                        <td class="__TWPFX__px-sm __TWPFX__py-md"><e-input v-model="al.label" placeholder="e.g. Transportation" /></td>
                        <td class="__TWPFX__px-sm __TWPFX__py-md"><e-input v-model="al.type" variant="dropdown" placeholder="Select Allowance Type" @click="al.type = al.type || 'Fixed Monthly'" /></td>
                        <td class="__TWPFX__px-sm __TWPFX__py-md"><e-input v-model="al.amount" type="number" placeholder="e.g. 700000" /></td>
                        <td class="__TWPFX__px-sm __TWPFX__py-md"><e-input v-model="al.desc" placeholder="e.g. Subject to policies" /></td>
                        <td class="__TWPFX__px-sm __TWPFX__py-md"><e-icon-button type="Ghost" label="Delete row" @click="wiz.allowances.splice(ai, 1)"><span class="__TWPFX__i-tabler-trash __TWPFX__text-semantic-error" aria-hidden="true" /></e-icon-button></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="__TWPFX__mt-md">
                  <e-button type="Ghost" @click="wizAddRow"><template #left><span class="__TWPFX__i-tabler-plus" aria-hidden="true" /></template>Add Row</e-button>
                </div>
              </div>
            </template>
          </div>
        </div>
        <!-- wizard-footer: official EPanelSection FooterDefault (layout-06) -->
        <e-panel-section type="FooterDefault">
          <template #left><e-button type="Ghost" :disabled="wiz.step === 1" @click="wizGo(wiz.step - 1)">Back</e-button></template>
          <template #right>
            <e-button type="Tonal" @click="notify('Success', 'Draft saved', 'Your offer draft is stored. (Demo action)')">Save As Draft</e-button>
            <e-button type="Filled" :disabled="wiz.step === 1 && !wiz.position" @click="wizNext">Next</e-button>
          </template>
        </e-panel-section>
      </div>

      <!-- ================= Pages 5 & 6 - Candidates grid / directory (specs page-05 / page-06, shared shell) ================= -->
      <div v-if="viewId === 5 || viewId === 6">
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-md __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-lg __TWPFX__flex-wrap">
          <h1 class="ts-bold-title-md __TWPFX__text-system-text-head">Candidates</h1>
          <div class="__TWPFX__flex __TWPFX__gap-md">
            <e-button type="Outlined" @click="notify('Info', 'Import Data', 'Demo action.')">Import Data</e-button>
            <e-button type="Filled" @click="showAddModal = true"><template #left><span class="__TWPFX__i-tabler-plus" aria-hidden="true" /></template>Add Candidate</e-button>
          </div>
        </div>
        <!-- list-view-toolbar (custom element per specs page-05/06) -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-md __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap">
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__flex-wrap">
            <e-icon-button type="Tonal" label="Toggle filter panel" @click="p5.showFilters = !p5.showFilters"><span class="__TWPFX__i-tabler-filter" aria-hidden="true" /></e-icon-button>
            <div style="width: 160px"><e-input value="Default View" variant="dropdown" @click="notify('Info', 'Saved views', 'Demo action.')" /></div>
            <div style="width: 280px"><e-input v-model="p56.q" placeholder="Enter keywords: Job position, Position C..." /></div>
            <e-button type="Filled" @click="notify('Success', 'Filters applied', 'Keyword filter demo action.')">Apply</e-button>
          </div>
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-pagination v-model="p56.page" :pages="84" compact :total-items="999" :items-per-page="12" />
            <e-icon-button type="Outlined" label="Refresh" @click="notify('Info', 'Refreshed', 'Demo action.')"><span class="__TWPFX__i-tabler-refresh" aria-hidden="true" /></e-icon-button>
            <e-icon-button type="Outlined" label="Table settings" @click="notify('Info', 'Settings', 'Demo action.')"><span class="__TWPFX__i-tabler-settings" aria-hidden="true" /></e-icon-button>
            <e-icon-button type="Outlined" label="Switch card / table layout" @click="go(viewId === 5 ? 6 : 5)"><span :class="viewId === 5 ? '__TWPFX__i-tabler-table' : '__TWPFX__i-tabler-layout-grid'" aria-hidden="true" /></e-icon-button>
          </div>
        </div>
        <!-- Page 5 body: 280px filter panel + candidate card grid -->
        <div v-if="viewId === 5" class="__TWPFX__p-lg __TWPFX__gap-lg esx-filtergrid" :style="p5.showFilters ? '' : 'grid-template-columns: minmax(0, 1fr)'">
          <div v-if="p5.showFilters">
            <e-filter-panel :active-count="2" @apply="notify('Success', 'Filters applied', 'Hook this to your query. (Demo)')" @clear="p5Clear">
              <e-filter-field label="Candidate Name" type="General">
                <template #icon><span class="__TWPFX__i-tabler-user" aria-hidden="true" /></template>
                <e-input v-model="p5.name" placeholder="e.g. John Doe" />
              </e-filter-field>
              <e-filter-field label="Candidate ID" type="General">
                <template #icon><span class="__TWPFX__i-tabler-id" aria-hidden="true" /></template>
                <e-input v-model="p5.cid" placeholder="e.g. ID-CN-0001" />
              </e-filter-field>
              <e-filter-field label="Phone Number" type="Phone">
                <template #icon><span class="__TWPFX__i-tabler-phone" aria-hidden="true" /></template>
                <span class="__TWPFX__flex __TWPFX__gap-sm">
                  <span style="width: 84px; flex: none"><e-input value="+62" variant="dropdown" /></span>
                  <span style="flex: 1; min-width: 0"><e-input v-model="p5.phone" placeholder="812 3456 7890" /></span>
                </span>
              </e-filter-field>
              <e-filter-field label="Email" type="General">
                <template #icon><span class="__TWPFX__i-tabler-mail" aria-hidden="true" /></template>
                <e-input v-model="p5.email" type="email" placeholder="e.g. name@mail.com" />
              </e-filter-field>
              <e-filter-field label="Location(s)" type="General">
                <template #icon><span class="__TWPFX__i-tabler-map-pin" aria-hidden="true" /></template>
                <e-input v-model="p5.loc" placeholder="e.g. Jakarta" />
                <template #suggestions>
                  <button v-for="city in ['Jakarta', 'Bandung', 'Surabaya']" :key="city" type="button" class="ts-bold-body-sm __TWPFX__text-brand-brand" style="cursor: pointer" @click="p5.loc = city">+ {{ city }}</button>
                </template>
              </e-filter-field>
              <e-button type="Outlined" block @click="notify('Success', 'Filters saved', 'Saved as a reusable view. (Demo)')">Save Filters</e-button>
            </e-filter-panel>
          </div>
          <div class="esx-cards __TWPFX__gap-lg">
            <e-candidate-card v-for="c in p5Cards" :key="c.id" :name="c.name" :headline="c.headline" :selected="p5.sel === c.id" @click="p5.sel = c.id">
              <template #avatar><e-avatar :name="c.name" size="lg" /></template>
              <template #chips>
                <e-chip variant="Colored">{{ c.match }}% match</e-chip>
                <e-chip variant="Neutral">{{ c.loc }}</e-chip>
                <e-chip variant="Neutral">{{ c.exp }}</e-chip>
              </template>
              <span class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-sm">
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-phone __TWPFX__text-system-text-mute" aria-hidden="true" />{{ c.phone }}</span>
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-mail __TWPFX__text-system-text-mute" aria-hidden="true" />{{ c.email }}</span>
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-cash __TWPFX__text-system-text-mute" aria-hidden="true" />{{ c.salary }} <span class="__TWPFX__text-system-text-mute">current</span></span>
                <span class="__TWPFX__mt-sm">
                  <span class="ts-bold-body-sm __TWPFX__text-system-text-head __TWPFX__block">{{ c.expTitle }}</span>
                  <span class="ts-regular-body-sm __TWPFX__text-system-text-mute __TWPFX__block">{{ c.expCo }}</span>
                  <button type="button" class="ts-bold-body-sm __TWPFX__text-brand-brand" style="cursor: pointer" @click.stop="notify('Info', 'Full profile', 'Demo action.')">See More</button>
                </span>
              </span>
              <template #actions>
                <e-icon-button type="Outlined" label="View resume" @click="go(7)"><span class="__TWPFX__i-tabler-file-text" aria-hidden="true" /></e-icon-button>
                <e-icon-button type="Outlined" label="Send email" @click="notify('Info', 'Compose email', 'Demo action.')"><span class="__TWPFX__i-tabler-mail" aria-hidden="true" /></e-icon-button>
              </template>
            </e-candidate-card>
          </div>
        </div>
        <!-- Page 6 body: wide directory table with per-column search / select filters -->
        <div v-else class="__TWPFX__p-lg">
          <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-lg" style="overflow-x: auto">
            <e-data-table aria-label="Candidate directory" :empty="!p6Rows.length">
              <template #columns>
                <e-table-column type="OnlyCheckbox" :checked="p6AllSelected" @change="p6ToggleAll" />
                <e-table-column type="OnlyTitle" label="Action" :width="130" />
                <e-table-column type="OnlyTitle" label="Photo" :width="70" />
                <e-table-column type="FullSearch" label="ID" :value="p6.fId" placeholder="Search ID" :width="130" @input="v => (p6.fId = v)" />
                <e-table-column type="FullSearch" label="Name" :value="p6.fName" placeholder="Search Name" :width="200" @input="v => (p6.fName = v)" />
                <e-table-column type="FullSelect" label="City & Province" :value="p6.fCity" :options="p6.cityOpts" :width="170" @input="v => (p6.fCity = v)" />
                <e-table-column type="FullSelect" label="Country" value="" :options="['Indonesia', 'Malaysia', 'Singapore']" :width="140" />
                <e-table-column type="FullSelect" label="Nationality" value="" :options="['Indonesian', 'Malaysian']" :width="140" />
                <e-table-column type="FullSearch" label="Phone" value="" placeholder="Search Phone" :width="160" />
                <e-table-column type="FullSearch" label="Email" value="" placeholder="Search Email" :width="200" />
              </template>
              <tr v-for="r in p6Rows" :key="r.id" :class="{ 'is-selected': p6.sel.includes(r.id) }">
                <e-table-row type="OnlyCheckbox" :value="p6.sel.includes(r.id)" @change="p6ToggleRow(r.id)" />
                <e-table-row type="ActionDropdown">
                  <e-split-button type="Outlined" label="Action" :items="p6.actionMenu" @click="openPanel(candidates[0])" @select="p6RowAction($event, r)" />
                </e-table-row>
                <e-table-row type="OnlyPhoto"><e-avatar :name="r.name" size="sm" /></e-table-row>
                <e-table-row type="TextOnly" :value="r.id" />
                <e-table-row type="TextLink" :value="r.name" @click="go(11)" />
                <e-table-row type="TextOnly" :value="r.city" />
                <e-table-row type="TextOnly" :value="r.country" />
                <e-table-row type="TextOnly" :value="r.nat" />
                <e-table-row type="TextOnly" :value="r.phone" />
                <e-table-row type="TextOnly" :value="r.email" />
              </tr>
              <template #footer>
                <e-pagination v-model="p6.page" :pages="1" :total-items="p6Rows.length" :items-per-page="10" />
              </template>
            </e-data-table>
          </div>
        </div>
      </div>

    <!-- ===================== Candidate detail panel (spec layout-05 EPanel + composite-06 EInfoBlock) ===================== -->
    <e-panel :value="!!panelCandidate" title="Candidate Details" :width="440" @close="closePanel">
      <template v-if="panelCandidate">
        <div class="es-panel__card">
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-avatar :name="panelCandidate.name" size="lg" />
            <div>
              <p class="ts-bold-body-lg __TWPFX__text-system-text-head">{{ panelCandidate.name }}</p>
              <p class="ts-regular-body-md __TWPFX__text-system-text-mute">{{ panelCandidate.role }} · {{ panelCandidate.dept }}</p>
            </div>
          </div>
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__flex-wrap">
            <e-status-chip :type="panelCandidate.statusType" :label="panelCandidate.status" />
            <e-chip variant="Colored">{{ panelCandidate.score }}% match</e-chip>
          </div>
        </div>

        <div class="es-panel__card">
          <e-info-block label="Email" :value="panelCandidate.email" />
          <e-info-block label="Phone" :value="panelCandidate.phone" />
          <e-info-block label="Location" :value="panelCandidate.location" />
        </div>

        <div class="es-panel__card">
          <e-info-block label="Timeline" :entries="panelTimelineEntries" />
        </div>
      </template>
      <template #footer>
        <e-button type="Outlined" :disabled="!panelCandidate || panelCandidate.status === 'Rejected'" @click="askRejectCandidate(panelCandidate)">
          <template #left><span class="__TWPFX__i-tabler-ban" aria-hidden="true" /></template>
          Reject
        </e-button>
        <e-button type="Filled" :disabled="!panelCandidate || panelCandidate.status === 'Hired' || panelCandidate.status === 'Rejected'" @click="advanceStage(panelCandidate)">
          <template #left><span class="__TWPFX__i-tabler-arrow-right" aria-hidden="true" /></template>
          Advance stage
        </e-button>
      </template>
    </e-panel>

    <!-- ===================== Add candidate modal ===================== -->
    <e-modal v-model="showAddModal" title="Add New Candidate" size="md">
      <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg">
        <e-input v-model="form.name" label="Full name" placeholder="e.g. Amelia Putri" required />
        <e-input v-model="form.email" type="email" label="Email" placeholder="name@email.com" required />
        <e-input v-model="form.phone" label="Phone number" placeholder="+62 8xx xxxx xxxx" />
        <div>
          <p class="ts-regular-body-md __TWPFX__text-system-text-body __TWPFX__mb-sm">Application source</p>
          <div class="__TWPFX__flex __TWPFX__gap-lg __TWPFX__flex-wrap">
            <e-radio v-model="form.source" option="Referral" label="Referral" />
            <e-radio v-model="form.source" option="Job Portal" label="Job Portal" />
            <e-radio v-model="form.source" option="LinkedIn" label="LinkedIn" />
          </div>
        </div>
        <e-switch v-model="form.notifyEmail" label="Send confirmation email to candidate" />
      </div>
      <template #footer>
        <e-button type="Ghost" @click="showAddModal = false">Cancel</e-button>
        <e-button type="Filled" :disabled="!form.name || !form.email" @click="submitAddCandidate">
          <template #left><span class="__TWPFX__i-tabler-plus" aria-hidden="true" /></template>
          Save Candidate
        </e-button>
      </template>
    </e-modal>

    <!-- ===================== Confirmation modal (destructive actions) ===================== -->
    <e-modal v-model="confirmState.open" :title="confirmState.title" size="sm">
      <p class="ts-regular-body-md __TWPFX__text-system-text-body">{{ confirmState.message }}</p>
      <template #footer>
        <e-button type="Ghost" @click="confirmState.open = false">Cancel</e-button>
        <e-button type="Filled" @click="confirmProceed">
          <template #left><span class="__TWPFX__i-tabler-check" aria-hidden="true" /></template>
          Yes, continue
        </e-button>
      </template>
    </e-modal>

    <!-- ===================== Floating toast (animated) ===================== -->
    <transition name="es-toast-pop">
      <div v-if="toast.show" class="__TWPFX__fixed" style="top: 24px; right: 24px; z-index: 10000; width: 360px">
        <e-toast :type="toast.type" :title="toast.title" :description="toast.description" @close="toast.show = false">
          <template #icon><span :class="toast.type === 'Success' ? '__TWPFX__i-tabler-circle-check-filled' : '__TWPFX__i-tabler-info-circle-filled'" aria-hidden="true" /></template>
        </e-toast>
      </div>
    </transition>

    <!-- ===================== Pages 7 & 8 - Resume Builder (specs page-07 / page-08, fullscreen Browser EModal) ===================== -->
    <e-modal :value="viewId === 7 || viewId === 8" title="Resume Builder" size="fullscreen" browser @input="overlayInput" @close="go(0)">
      <div class="__TWPFX__flex __TWPFX__flex-col" style="height: 100%; min-height: 70vh">
        <!-- mode-toolbar (custom element: Editor / Design tabs + Save Template split button + Download) -->
        <div class="__TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__px-lg __TWPFX__py-sm __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap">
          <e-tabs :value="viewId === 7 ? 0 : 1" :items="[{ label: 'Editor' }, { label: 'Design' }]" variant="basic" @input="v => go(v === 0 ? 7 : 8)" />
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
            <e-split-button type="Outlined" label="Save Template" :items="[{ label: 'Save as New Template' }, { label: 'Overwrite Current' }]" @click="notify('Success', 'Template saved', 'Demo action.')" @select="notify('Success', $event.label, 'Demo action.')" />
            <e-button type="Filled" @click="notify('Success', 'Download started', 'Rendering resume as PDF. (Demo)')"><template #left><span class="__TWPFX__i-tabler-download" aria-hidden="true" /></template>Download</e-button>
          </div>
        </div>
        <div class="esx-builder">
          <!-- Page 7 sidebar: section manager (Displayed / Hidden groups, eye toggles) -->
          <div v-if="viewId === 7" class="__TWPFX__border-r __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__flex __TWPFX__flex-col">
            <div class="__TWPFX__bg-system-surface-strong __TWPFX__px-lg __TWPFX__py-sm __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between">
              <span class="ts-bold-body-sm __TWPFX__text-system-text-head">Displayed</span>
              <e-chip variant="Neutral">{{ rbShown.length }}</e-chip>
            </div>
            <div v-for="s in rbShown" :key="s.name" class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft">
              <span :class="s.icon" class="__TWPFX__text-system-text-mute" aria-hidden="true" />
              <span class="ts-regular-body-md __TWPFX__text-system-text-head" style="flex: 1">{{ s.name }}</span>
              <e-icon-button type="Ghost" label="Hide section" @click="rbToggle(s)"><span class="__TWPFX__i-tabler-eye __TWPFX__text-brand-brand" aria-hidden="true" /></e-icon-button>
              <span class="__TWPFX__i-tabler-chevron-right __TWPFX__text-system-text-mute" aria-hidden="true" />
            </div>
            <div class="__TWPFX__bg-system-surface-strong __TWPFX__px-lg __TWPFX__py-sm __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between">
              <span class="ts-bold-body-sm __TWPFX__text-system-text-head">Hidden</span>
              <e-chip variant="Neutral">{{ rbHidden.length }}</e-chip>
            </div>
            <div v-for="s in rbHidden" :key="s.name" class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft">
              <span :class="s.icon" class="__TWPFX__text-system-text-mute" aria-hidden="true" />
              <span class="ts-regular-body-md __TWPFX__text-system-text-mute" style="flex: 1">{{ s.name }}</span>
              <e-icon-button type="Ghost" label="Show section" @click="rbToggle(s)"><span class="__TWPFX__i-tabler-eye-off __TWPFX__text-system-text-mute" aria-hidden="true" /></e-icon-button>
              <span class="__TWPFX__i-tabler-chevron-right __TWPFX__text-system-text-mute" aria-hidden="true" />
            </div>
            <div class="__TWPFX__bg-system-surface-soft __TWPFX__rounded-md __TWPFX__p-lg __TWPFX__m-lg __TWPFX__flex __TWPFX__gap-md" style="margin-top: auto">
              <img :src="illos.welcome" alt="" style="width: 44px; height: 44px; flex: none" />
              <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Toggle sections on or off - the preview updates instantly.</p>
            </div>
          </div>
          <!-- Page 8 sidebar: Customize Your Template (setting cards with inline dropdowns) -->
          <div v-else class="__TWPFX__border-r __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__flex __TWPFX__flex-col">
            <div class="__TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft"><span class="ts-bold-body-md __TWPFX__text-system-text-head">Customize Your Template</span></div>
            <div class="__TWPFX__bg-system-surface-soft __TWPFX__p-md __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-md" style="flex: 1">
              <div v-for="card in rb.designCards" :key="card.title" class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-md __TWPFX__p-lg">
                <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm __TWPFX__mb-md">
                  <span :class="card.icon" class="__TWPFX__text-brand-brand" aria-hidden="true" />
                  <span class="ts-bold-body-sm __TWPFX__text-system-text-head">{{ card.title }}</span>
                </div>
                <div v-for="row in card.rows" :key="row.label" class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__py-xs">
                  <span class="ts-regular-body-sm __TWPFX__text-system-text-body">{{ row.label }}</span>
                  <span style="width: 170px; flex: none"><e-input :value="row.value" variant="dropdown" @click="notify('Info', row.label, 'Setting dropdown demo action.')" /></span>
                </div>
              </div>
            </div>
          </div>
          <!-- Preview canvas: A4 page on surface-strong (shared by pages 7 & 8) -->
          <div class="__TWPFX__bg-system-surface-strong __TWPFX__p-xxl" style="overflow: auto">
            <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-xxl __TWPFX__mx-auto __TWPFX__shadow-Smooth" style="max-width: 560px">
              <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__justify-between __TWPFX__gap-lg __TWPFX__mb-lg">
                <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md">
                  <e-avatar name="Christopher Aditya" size="xl" />
                  <div>
                    <p class="ts-bold-title-md __TWPFX__text-system-text-head">Christopher Aditya</p>
                    <p class="ts-regular-body-sm __TWPFX__text-system-text-mute">Senior Marketing Specialist</p>
                  </div>
                </div>
                <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-xs">
                  <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-phone __TWPFX__text-system-text-mute" aria-hidden="true" />+62 812 9000 1122</span>
                  <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-mail __TWPFX__text-system-text-mute" aria-hidden="true" />chris.aditya@mail.com</span>
                  <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-map-pin __TWPFX__text-system-text-mute" aria-hidden="true" />Jakarta, Indonesia</span>
                </div>
              </div>
              <div v-for="sec in rbShown" :key="'prev-' + sec.name" class="__TWPFX__mb-lg">
                <p class="ts-bold-body-lg __TWPFX__text-system-text-head">{{ sec.name }}</p>
                <hr class="__TWPFX__border-system-border-soft __TWPFX__my-sm" style="border-style: solid; border-width: 1px 0 0" />
                <p class="ts-regular-body-sm __TWPFX__text-system-text-body">{{ sec.preview }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </e-modal>

    <!-- ===================== Pages 9 & 10 - Bulk Send for Approval (specs page-09 / page-10, fullscreen EModal) ===================== -->
    <e-modal :value="viewId === 9 || viewId === 10" title="Bulk Send for Approval" size="fullscreen" browser @input="overlayInput" @close="go(0)">
      <div class="__TWPFX__bg-system-surface-strong __TWPFX__p-md esx-bulk __TWPFX__gap-md" :class="{ 'esx-lc': bulk.lc, 'esx-rc': bulk.rc }" style="min-height: 70vh">
        <!-- Left pane: candidate list (page-09 expanded) or 56px initials rail (page-10 collapsed) -->
        <div v-if="!bulk.lc" class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__flex __TWPFX__flex-col" style="min-width: 0">
          <div class="__TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
            <span class="ts-bold-body-md __TWPFX__text-system-text-head" style="flex: 1">Candidates</span>
            <e-chip variant="Neutral">{{ bulk.cands.length }}</e-chip>
            <e-icon-button type="Ghost" label="Collapse candidate list" @click="bulk.lc = true"><span class="__TWPFX__i-tabler-layout-sidebar-left-collapse" aria-hidden="true" /></e-icon-button>
          </div>
          <div style="flex: 1; overflow-y: auto">
            <button v-for="(c, ci) in bulk.cands" :key="c.id" type="button" class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm __TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__w-full" style="cursor: pointer; text-align: left" :class="bulk.sel === ci ? 'esx-selrow __TWPFX__bg-brand-brand-surface-soft' : '__TWPFX__bg-neutral-pure-white'" @click="bulk.sel = ci">
              <span style="flex: 1; min-width: 0">
                <span class="ts-bold-body-sm __TWPFX__text-system-text-head __TWPFX__block __TWPFX__truncate">{{ c.name }}</span>
                <span class="ts-regular-label-sm __TWPFX__text-system-text-mute __TWPFX__block __TWPFX__truncate">{{ c.role }}</span>
              </span>
              <e-chip v-if="c.st.comp === 'chip'" variant="Neutral">{{ c.st.label }}</e-chip>
              <e-status-chip v-else :type="c.st.type" :label="c.st.label" />
              <e-icon-button type="Ghost" label="Remove candidate" @click.stop="bulkRemove(ci)"><span class="__TWPFX__i-tabler-trash __TWPFX__text-semantic-error" aria-hidden="true" /></e-icon-button>
            </button>
          </div>
          <div class="__TWPFX__px-lg __TWPFX__py-md __TWPFX__border-t __TWPFX__border-solid __TWPFX__border-system-border-soft ts-regular-label-sm __TWPFX__text-system-text-mute">
            Navigate with <span class="__TWPFX__bg-system-surface-strong __TWPFX__rounded-sm __TWPFX__px-xs ts-bold-label-sm">Ctrl</span> + <span class="__TWPFX__bg-system-surface-strong __TWPFX__rounded-sm __TWPFX__px-xs ts-bold-label-sm">&#8593;</span> or <span class="__TWPFX__bg-system-surface-strong __TWPFX__rounded-sm __TWPFX__px-xs ts-bold-label-sm">&#8595;</span>
          </div>
        </div>
        <div v-else class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-sm __TWPFX__p-sm">
          <e-icon-button type="Ghost" label="Expand candidate list" @click="bulk.lc = false"><span class="__TWPFX__i-tabler-layout-sidebar-left-expand" aria-hidden="true" /></e-icon-button>
          <span class="ts-regular-label-sm __TWPFX__text-system-text-mute">Total: {{ bulk.cands.length }}</span>
          <button v-for="(c, ci) in bulk.cands" :key="'rail-' + c.id" type="button" class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__rounded-md ts-bold-label-sm" style="width: 32px; height: 32px; cursor: pointer" :class="bulk.sel === ci ? '__TWPFX__bg-brand-brand-surface-soft __TWPFX__text-brand-brand __TWPFX__border __TWPFX__border-solid __TWPFX__border-brand-brand' : '__TWPFX__bg-system-surface-strong __TWPFX__text-system-text-body'" :aria-label="'Select ' + c.name" @click="bulk.sel = ci">{{ c.initials }}</button>
        </div>
        <!-- Center pane: approval actions -->
        <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__flex __TWPFX__flex-col" style="min-width: 0">
          <div class="__TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
            <span class="ts-bold-body-md __TWPFX__text-system-text-head" style="flex: 1">Approval Actions</span>
            <e-chip variant="Neutral">Info</e-chip>
          </div>
          <div class="__TWPFX__p-lg __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg" style="flex: 1; overflow-y: auto">
            <!-- apply-mode radio cards (custom element per spec page-09) -->
            <div class="__TWPFX__grid __TWPFX__gap-md esx-two-col" style="grid-template-columns: 1fr 1fr">
              <button type="button" class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__border __TWPFX__border-solid __TWPFX__rounded-md __TWPFX__p-lg" style="cursor: pointer; text-align: left" :class="bulk.applyAll ? '__TWPFX__border-brand-brand __TWPFX__bg-brand-brand-surface-soft' : '__TWPFX__border-system-border-soft __TWPFX__bg-neutral-pure-white'" @click="bulk.applyAll = true">
                <span class="__TWPFX__i-tabler-stack-2 __TWPFX__text-brand-brand" aria-hidden="true" />
                <span><span class="ts-bold-body-sm __TWPFX__block" :class="bulk.applyAll ? '__TWPFX__text-brand-brand' : '__TWPFX__text-system-text-head'">Apply to All</span><span class="ts-regular-body-sm __TWPFX__text-system-text-mute __TWPFX__block">Use one template for every candidate</span></span>
              </button>
              <button type="button" class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__border __TWPFX__border-solid __TWPFX__rounded-md __TWPFX__p-lg" style="cursor: pointer; text-align: left" :class="!bulk.applyAll ? '__TWPFX__border-brand-brand __TWPFX__bg-brand-brand-surface-soft' : '__TWPFX__border-system-border-soft __TWPFX__bg-neutral-pure-white'" @click="bulk.applyAll = false">
                <span class="__TWPFX__i-tabler-file-text __TWPFX__text-brand-brand" aria-hidden="true" />
                <span><span class="ts-bold-body-sm __TWPFX__block" :class="!bulk.applyAll ? '__TWPFX__text-brand-brand' : '__TWPFX__text-system-text-head'">Only for {{ bulkSel.name }}</span><span class="ts-regular-body-sm __TWPFX__text-system-text-mute __TWPFX__block">Customize this candidate only</span></span>
              </button>
            </div>
            <e-tabs v-model="bulk.tab" :items="[{ label: 'Template & Approval' }, { label: 'Attachment (0)' }]" variant="underline" />
            <template v-if="bulk.tab === 0">
              <div class="__TWPFX__bg-system-surface-soft __TWPFX__rounded-md __TWPFX__p-lg __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg">
                <e-input value="Contract or PKWT" variant="dropdown" label="Contracy Type" disabled helper="Locked for bulk approval" />
                <div class="__TWPFX__flex __TWPFX__items-end __TWPFX__gap-md">
                  <span style="flex: 1; min-width: 0">
                    <e-dropdown-menu class="esx-dd" :value="bulk.menu === 'version'" type="DropdownList" :items="bulk.versions" @input="v => (bulk.menu = v ? 'version' : null)" @select="bulk.version = $event.label">
                      <e-input :value="bulk.version" variant="dropdown" label="Version" placeholder="Select Version" required />
                    </e-dropdown-menu>
                  </span>
                  <e-button type="Outlined" @click="notify('Info', 'Edit version', 'Demo action.')"><template #left><span class="__TWPFX__i-tabler-pencil" aria-hidden="true" /></template>Edit</e-button>
                </div>
              </div>
              <div class="__TWPFX__bg-system-surface-soft __TWPFX__rounded-md __TWPFX__p-lg __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-lg">
                <e-dropdown-menu class="esx-dd" :value="bulk.menu === 'ap1'" type="DropdownList" :items="bulk.approvers" @input="v => (bulk.menu = v ? 'ap1' : null)" @select="bulk.approver1 = $event.label">
                  <e-input :value="bulk.approver1" variant="dropdown" label="Approver 1 (KAM)" placeholder="Select Approver" required />
                </e-dropdown-menu>
                <e-dropdown-menu class="esx-dd" :value="bulk.menu === 'ap2'" type="DropdownList" :items="bulk.approvers" @input="v => (bulk.menu = v ? 'ap2' : null)" @select="bulk.approver2 = $event.label">
                  <e-input :value="bulk.approver2" variant="dropdown" label="Approver 2 (KAM)" placeholder="Select Approver" />
                </e-dropdown-menu>
              </div>
            </template>
            <p v-else class="ts-regular-body-sm __TWPFX__text-system-text-mute">No attachments yet. Drop files on the contract preview to attach them. (Demo)</p>
          </div>
        </div>
        <!-- Right pane: contract preview (page-09 expanded) or 56px rail (page-10 collapsed) -->
        <div v-if="!bulk.rc" class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__flex __TWPFX__flex-col" style="min-width: 0">
          <div class="__TWPFX__px-lg __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
            <span class="ts-bold-body-md __TWPFX__text-system-text-head" style="flex: 1">Contract Preview</span>
            <e-chip variant="Neutral">Summary</e-chip>
            <e-icon-button type="Ghost" label="Collapse preview" @click="bulk.rc = true"><span class="__TWPFX__i-tabler-layout-sidebar-right-collapse" aria-hidden="true" /></e-icon-button>
          </div>
          <div class="__TWPFX__bg-system-surface-soft __TWPFX__p-md" style="flex: 1; overflow-y: auto">
            <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-sm __TWPFX__mb-md">
              <span class="ts-bold-body-sm __TWPFX__text-system-text-head __TWPFX__truncate">{{ bulkSel.name }}</span>
              <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-xs">
                <e-icon-button type="Ghost" label="Zoom out" :disabled="bulk.zoom <= 50" @click="bulk.zoom -= 25"><span class="__TWPFX__i-tabler-zoom-out" aria-hidden="true" /></e-icon-button>
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body">{{ bulk.zoom }}%</span>
                <e-icon-button type="Ghost" label="Zoom in" :disabled="bulk.zoom >= 150" @click="bulk.zoom += 25"><span class="__TWPFX__i-tabler-zoom-in" aria-hidden="true" /></e-icon-button>
              </span>
            </div>
            <div class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__p-lg __TWPFX__mx-auto __TWPFX__shadow-Smooth" :style="{ width: Math.round(232 * bulk.zoom / 100) + 'px' }">
              <p class="ts-bold-label-sm __TWPFX__text-system-text-head" style="text-align: center">EMPLOYMENT AGREEMENT</p>
              <p class="ts-regular-label-sm __TWPFX__text-system-text-mute __TWPFX__mb-md" style="text-align: center">No: {{ bulk.version || 'Select a version' }}</p>
              <p class="ts-regular-label-sm __TWPFX__text-system-text-body __TWPFX__mb-sm">1. The parties agree that {{ bulkSel.name }} will be engaged as {{ bulkSel.role }} under the selected contract template.</p>
              <p class="ts-regular-label-sm __TWPFX__text-system-text-body __TWPFX__mb-sm">2. Compensation, allowances, and benefits follow the version chosen in Approval Actions.</p>
              <p class="ts-regular-label-sm __TWPFX__text-system-text-body">3. This preview is generated for review before the request is sent to the approvers.</p>
            </div>
          </div>
        </div>
        <div v-else class="__TWPFX__bg-neutral-pure-white __TWPFX__rounded-md __TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-sm __TWPFX__p-sm">
          <e-icon-button type="Ghost" label="Expand preview" @click="bulk.rc = false"><span class="__TWPFX__i-tabler-layout-sidebar-right-expand" aria-hidden="true" /></e-icon-button>
          <e-icon-button type="Outlined" label="Contract document" @click="bulk.rc = false"><span class="__TWPFX__i-tabler-file-text __TWPFX__text-brand-brand" aria-hidden="true" /></e-icon-button>
        </div>
      </div>
      <template #footer>
        <e-button type="Outlined" @click="go(0)">Cancel</e-button>
        <e-button type="Filled" :disabled="!bulk.version || !bulk.approver1" @click="bulkSend">Send for Approval</e-button>
      </template>
    </e-modal>

    <!-- ===================== Pages 11 & 12 - Employment Detail (specs page-11 / page-12, wide EPanel MultiCard) ===================== -->
    <e-panel :value="viewId === 11 || viewId === 12" title="Employment Detail" :width="1112" @close="go(0)">
      <template #subheader>
        <div class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-md">
          <!-- panel-detail-header: candidate switcher + prev / next -->
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap">
            <span style="width: 280px">
              <e-dropdown-menu class="esx-dd" :value="emp.menu" type="DropdownList" :items="empSwitchItems" @input="v => (emp.menu = v)" @select="empSwitch($event)">
                <e-input :value="empC.name" variant="dropdown" />
              </e-dropdown-menu>
            </span>
            <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
              <e-icon-button type="Outlined" label="Previous contract" @click="empStep(-1)"><span class="__TWPFX__i-tabler-chevron-left" aria-hidden="true" /></e-icon-button>
              <e-icon-button type="Outlined" label="Next contract" @click="empStep(1)"><span class="__TWPFX__i-tabler-chevron-right" aria-hidden="true" /></e-icon-button>
            </span>
          </div>
          <!-- summary bar: avatar + name + status + meta chips -->
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-md __TWPFX__flex-wrap">
            <e-avatar :name="empC.name" size="lg" />
            <span class="ts-bold-body-lg __TWPFX__text-system-text-head">{{ empC.name }}</span>
            <e-status-chip type="Success" label="Active Employee" />
            <e-chip variant="Neutral">{{ empC.empId }}</e-chip>
            <e-chip variant="Neutral">{{ empC.company }}</e-chip>
            <e-chip variant="Neutral">{{ empC.tenure }}</e-chip>
          </div>
        </div>
      </template>
      <div class="esx-emp __TWPFX__gap-md">
        <!-- employment-history-tree (custom element: company > contract group > version cards on dotted timeline) -->
        <div class="es-panel__card">
          <p class="ts-bold-body-md __TWPFX__text-system-text-head __TWPFX__mb-md">Employment History</p>
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm __TWPFX__mb-md">
            <span class="__TWPFX__rounded-full __TWPFX__bg-brand-brand" style="width: 10px; height: 10px; flex: none" />
            <span class="ts-bold-body-sm __TWPFX__text-system-text-head" style="flex: 1">PT Elabram Systems</span>
            <span class="__TWPFX__i-tabler-chevron-down __TWPFX__text-system-text-mute" aria-hidden="true" />
          </div>
          <div class="__TWPFX__bg-system-surface-soft __TWPFX__rounded-md __TWPFX__p-md">
            <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-sm __TWPFX__mb-md">
              <span class="__TWPFX__i-tabler-folder __TWPFX__text-system-text-mute" aria-hidden="true" />
              <span style="min-width: 0">
                <span class="ts-bold-body-sm __TWPFX__text-system-text-head __TWPFX__block">{{ empC.group }}</span>
                <span class="ts-regular-label-sm __TWPFX__text-system-text-mute __TWPFX__block">{{ empC.groupRef }}</span>
              </span>
            </div>
            <div class="esx-dotline __TWPFX__pl-md __TWPFX__flex __TWPFX__flex-col __TWPFX__gap-md">
              <button v-for="(v, vi) in empC.versions" :key="v.no + vi" type="button" class="__TWPFX__bg-neutral-pure-white __TWPFX__border __TWPFX__border-solid __TWPFX__rounded-md __TWPFX__p-md __TWPFX__w-full" style="cursor: pointer; text-align: left" :class="empC.sel === vi ? '__TWPFX__border-brand-brand' : '__TWPFX__border-system-border-soft'" @click="empC.sel = vi">
                <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm __TWPFX__mb-sm">
                  <e-chip variant="Neutral">{{ v.tag }}</e-chip>
                  <e-status-chip v-if="v.badge === 'Current'" type="Success" label="Current" />
                  <e-chip v-else variant="Neutral">{{ v.badge }}</e-chip>
                </span>
                <span class="ts-bold-body-sm __TWPFX__text-system-text-head __TWPFX__block __TWPFX__mb-sm">{{ v.no }}</span>
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-calendar __TWPFX__text-system-text-mute" aria-hidden="true" />{{ v.range }} <span :class="v.flagCls">{{ v.flag }}</span></span>
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-briefcase __TWPFX__text-system-text-mute" aria-hidden="true" />{{ v.role }}</span>
                <span class="ts-regular-body-sm __TWPFX__text-system-text-body __TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-cash __TWPFX__text-system-text-mute" aria-hidden="true" />{{ v.salary }}</span>
              </button>
            </div>
          </div>
        </div>
        <!-- contract-detail card: header + approval-stage-stepper + tabs -->
        <div class="es-panel__card">
          <div class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap __TWPFX__mb-lg">
            <span class="ts-bold-body-md __TWPFX__text-system-text-head">{{ empC.versions[empC.sel].no }}</span>
            <e-split-button type="Outlined" :label="empC.action" :items="empC.actionItems" @click="notify('Info', empC.action, 'Demo action.')" @select="notify('Info', $event.label, 'Demo action.')" />
          </div>
          <!-- approval-stage-stepper (custom element: 6 stages, done = brand circle + brand label) -->
          <div class="__TWPFX__flex __TWPFX__items-start __TWPFX__mb-lg" style="overflow-x: auto">
            <template v-for="(stage, sgi) in empStages">
              <span v-if="sgi > 0" :key="'line-' + sgi" class="esx-step-line" :class="sgi < empC.doneSteps ? '__TWPFX__bg-brand-brand' : '__TWPFX__bg-system-border-medium'" />
              <span :key="stage" class="__TWPFX__flex __TWPFX__flex-col __TWPFX__items-center __TWPFX__gap-xs" style="min-width: 72px">
                <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__rounded-full ts-bold-body-sm" style="width: 28px; height: 28px" :class="sgi < empC.doneSteps ? '__TWPFX__bg-brand-brand __TWPFX__text-neutral-pure-white' : '__TWPFX__bg-system-surface-strong __TWPFX__text-system-text-mute'">
                  <span v-if="sgi < empC.doneSteps" class="__TWPFX__i-tabler-check" aria-hidden="true" />
                  <span v-else>{{ sgi + 1 }}</span>
                </span>
                <span :class="sgi < empC.doneSteps ? 'ts-bold-label-sm __TWPFX__text-brand-brand' : 'ts-regular-label-sm __TWPFX__text-system-text-mute'">{{ stage }}</span>
              </span>
            </template>
          </div>
          <div class="__TWPFX__mb-lg"><e-tabs v-model="emp.tab" :items="[{ label: 'Summary' }, { label: 'Details' }, { label: 'Snapshots' }, { label: 'Timeline' }]" variant="underline" /></div>
          <!-- Summary tab (page-11): icon-tile info blocks in a two-column grid -->
          <div v-if="emp.tab === 0" class="__TWPFX__grid __TWPFX__gap-md esx-two-col" style="grid-template-columns: 1fr 1fr">
            <div v-for="b in empC.blocks" :key="b.label" class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md __TWPFX__py-md __TWPFX__border-b __TWPFX__border-solid __TWPFX__border-system-border-soft">
              <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__justify-center __TWPFX__bg-brand-brand-surface-soft __TWPFX__rounded-md" style="width: 36px; height: 36px; flex: none"><span :class="b.icon" class="__TWPFX__text-brand-brand" aria-hidden="true" /></span>
              <span style="min-width: 0">
                <span class="ts-regular-label-sm __TWPFX__text-system-text-mute __TWPFX__block">{{ b.label }}</span>
                <e-status-chip v-if="b.chip" type="Success" :label="b.value" />
                <span v-else class="ts-bold-body-sm __TWPFX__text-system-text-head __TWPFX__block">{{ b.value }}</span>
                <span v-if="b.meta" class="ts-regular-label-sm __TWPFX__text-system-text-mute __TWPFX__block">{{ b.meta }}</span>
              </span>
            </div>
          </div>
          <!-- Snapshots tab (page-12): grouped snapshot timeline list -->
          <div v-else-if="emp.tab === 2" class="__TWPFX__flex __TWPFX__flex-col __TWPFX__gap-md">
            <template v-for="grp in empC.snaps">
              <div :key="grp.strip" class="__TWPFX__bg-system-surface-strong __TWPFX__rounded-sm __TWPFX__px-lg __TWPFX__py-xs ts-bold-label-sm __TWPFX__text-system-text-mute">{{ grp.strip }}</div>
              <div v-for="row in grp.rows" :key="row.code" class="__TWPFX__flex __TWPFX__items-start __TWPFX__gap-md">
                <span class="__TWPFX__rounded-full" style="width: 10px; height: 10px; flex: none; margin-top: 14px" :class="row.latest ? '__TWPFX__bg-brand-brand' : '__TWPFX__bg-system-border-medium'" />
                <div class="__TWPFX__border __TWPFX__border-solid __TWPFX__border-system-border-soft __TWPFX__rounded-md __TWPFX__p-md __TWPFX__flex __TWPFX__items-center __TWPFX__justify-between __TWPFX__gap-md __TWPFX__flex-wrap" style="flex: 1; min-width: 0">
                  <span style="min-width: 0">
                    <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm"><span class="__TWPFX__i-tabler-file-text __TWPFX__text-system-text-mute" aria-hidden="true" /><span class="ts-bold-body-sm __TWPFX__text-system-text-head">{{ row.code }}</span><span class="ts-regular-body-sm __TWPFX__text-system-text-body">{{ row.label }}</span></span>
                    <span class="ts-regular-label-sm __TWPFX__text-system-text-mute __TWPFX__block">Digital - Signed: {{ row.signed }}</span>
                  </span>
                  <span class="__TWPFX__flex __TWPFX__items-center __TWPFX__gap-sm">
                    <span class="ts-regular-label-sm __TWPFX__text-system-text-mute">{{ row.at }}</span>
                    <e-status-chip v-if="row.latest" type="Success" label="Latest" />
                  </span>
                </div>
              </div>
            </template>
          </div>
          <p v-else class="ts-regular-body-sm __TWPFX__text-system-text-mute">This tab is intentionally light in the sample - see Summary and Snapshots for the reference layouts.</p>
        </div>
      </div>
    </e-panel>

    <!-- ===================== FAB navigator: jump between the 13 sample pages (bottom-left) ===================== -->
    <div class="esx-fab" :style="{ left: fabLeft + 'px' }">
      <e-dropdown-menu v-model="fabOpen" type="DropdownListGrouped" :items="fabItems" placement="top-start" :max-height="460" @select="go($event.id)">
        <e-icon-button type="Filled" label="Open sample pages navigator"><span class="__TWPFX__i-tabler-layout-grid" aria-hidden="true" /></e-icon-button>
      </e-dropdown-menu>
    </div>
  </div>
</template>

<script>
export default {
  name: "DesignSystemExample",
  layout: "dashboard", // __DSLAYOUT__
  data() {
    return {
      activeTab: 0,
      // ===== Sample pages navigator (13 pages in one file; see FAB bottom-left) =====
      viewId: 0, // 0 = benchmark dashboard, 1..12 = spec-true pages from src/components/page-01..12.json
      fabOpen: false,
      fabLeft: 24, // px; measured from this component's left edge (see esxPlaceFab) so the FAB sits inside the page area, never over the host app's sidebar
      // EDropdownMenu contract: entries with only `group` render as section headers; entries with `id` + `label` are the clickable menu items.
      fabItems: [
        { group: "Benchmark" },
        { id: 0, label: "Dashboard (benchmark)" },
        { group: "Index Pages" },
        { id: 1, label: "1 - Candidate Pipeline" },
        { id: 2, label: "2 - Candidate List" },
        { id: 5, label: "5 - Candidates: Card Grid" },
        { id: 6, label: "6 - Candidates: Directory" },
        { group: "Form Wizard" },
        { id: 3, label: "3 - Offer Wizard: Setup" },
        { id: 4, label: "4 - Offer Wizard: Salary" },
        { group: "Fullscreen Modal" },
        { id: 7, label: "7 - Resume Builder: Editor" },
        { id: 8, label: "8 - Resume Builder: Design" },
        { id: 9, label: "9 - Bulk Approval: Expanded" },
        { id: 10, label: "10 - Bulk Approval: Collapsed" },
        { group: "Side Panel" },
        { id: 11, label: "11 - Employment: Summary" },
        { id: 12, label: "12 - Employment: Snapshots" },
      ],
      // ----- Page 1: Candidate Pipeline (spec page-01) -----
      p1: { stages: ["Application", "Screening", "Interview", "Offer", "Pre-Boarding", "Onboarding"], active: 3, q: "", page: 1, perPage: 5, sort: "none" },
      // ----- Page 2: Candidate List (spec page-02); journey cls/icon are full class literals -----
      p2: {
        q: "",
        page: 1,
        sort: "none",
        sel: [],
        menuFor: null,
        dropdowns: ["Onboarding Status", "Offer Confirmation", "Profile", "Contract", "Last Activity"],
        filters: ["Onboarding Status: In Progress"],
        rowMenu: [{ label: "View Detail" }, { label: "Send Reminder" }, { divider: true }, { label: "Withdraw", isDangerous: true }],
        rows: [
          { id: "C-2101", name: "Adi Rahman", contact: "+62 812 1111 2201", last: "2d ago", onboarding: { type: "Info", label: "In Progress" }, journey: [{ stage: "Offer Confirmation", status: "Accepted", cls: "__TWPFX__bg-semantic-success-surface-soft __TWPFX__text-semantic-success", icon: "__TWPFX__i-tabler-circle-check" }, { stage: "Profile", status: "Verified", cls: "__TWPFX__bg-semantic-success-surface-soft __TWPFX__text-semantic-success", icon: "__TWPFX__i-tabler-circle-check" }, { stage: "Contract", status: "Pending Response", cls: "__TWPFX__bg-semantic-info-surface-soft __TWPFX__text-semantic-info", icon: "__TWPFX__i-tabler-clock" }] },
          { id: "C-2102", name: "Bella Hartono", contact: "+62 813 2222 3302", last: "5h ago", onboarding: { type: "Success", label: "Completed" }, journey: [{ stage: "Offer Confirmation", status: "Accepted", cls: "__TWPFX__bg-semantic-success-surface-soft __TWPFX__text-semantic-success", icon: "__TWPFX__i-tabler-circle-check" }, { stage: "Profile", status: "Verified", cls: "__TWPFX__bg-semantic-success-surface-soft __TWPFX__text-semantic-success", icon: "__TWPFX__i-tabler-circle-check" }, { stage: "Contract", status: "Signed", cls: "__TWPFX__bg-semantic-success-surface-soft __TWPFX__text-semantic-success", icon: "__TWPFX__i-tabler-circle-check" }] },
          { id: "C-2103", name: "Chandra Wijaya", contact: "+62 815 3333 4403", last: "1d ago", onboarding: { type: "Warning", label: "At Risk" }, journey: [{ stage: "Offer Confirmation", status: "Expired", cls: "__TWPFX__bg-semantic-warning-surface-soft __TWPFX__text-semantic-warning", icon: "__TWPFX__i-tabler-alert-triangle" }, { stage: "Profile", status: "Overdue", cls: "__TWPFX__bg-semantic-warning-surface-soft __TWPFX__text-semantic-warning", icon: "__TWPFX__i-tabler-alert-triangle" }, { stage: "Contract", status: "Not Started", cls: "__TWPFX__bg-system-surface-soft __TWPFX__text-system-text-mute", icon: "__TWPFX__i-tabler-minus" }] },
          { id: "C-2104", name: "Dina Puspita", contact: "+62 811 4444 5504", last: "3d ago", onboarding: { type: "Error", label: "Withdrawn" }, journey: [{ stage: "Offer Confirmation", status: "Withdraw", cls: "__TWPFX__bg-semantic-error-surface-soft __TWPFX__text-semantic-error", icon: "__TWPFX__i-tabler-circle-x" }, { stage: "Profile", status: "Not Started", cls: "__TWPFX__bg-system-surface-soft __TWPFX__text-system-text-mute", icon: "__TWPFX__i-tabler-minus" }, { stage: "Contract", status: "Not Started", cls: "__TWPFX__bg-system-surface-soft __TWPFX__text-system-text-mute", icon: "__TWPFX__i-tabler-minus" }] },
          { id: "C-2105", name: "Eko Saputra", contact: "+62 812 5555 6605", last: "6d ago", onboarding: { type: "Info", label: "In Progress" }, journey: [{ stage: "Offer Confirmation", status: "Accepted", cls: "__TWPFX__bg-semantic-success-surface-soft __TWPFX__text-semantic-success", icon: "__TWPFX__i-tabler-circle-check" }, { stage: "Profile", status: "Pending Review", cls: "__TWPFX__bg-semantic-info-surface-soft __TWPFX__text-semantic-info", icon: "__TWPFX__i-tabler-clock" }, { stage: "Contract", status: "Not Started", cls: "__TWPFX__bg-system-surface-soft __TWPFX__text-system-text-mute", icon: "__TWPFX__i-tabler-minus" }] },
          { id: "C-2106", name: "Fitri Ananda", contact: "+62 817 6666 7706", last: "1w ago", onboarding: { type: "Brand", label: "New" }, journey: [{ stage: "Offer Confirmation", status: "Pending Response", cls: "__TWPFX__bg-semantic-info-surface-soft __TWPFX__text-semantic-info", icon: "__TWPFX__i-tabler-clock" }, { stage: "Profile", status: "Not Started", cls: "__TWPFX__bg-system-surface-soft __TWPFX__text-system-text-mute", icon: "__TWPFX__i-tabler-minus" }, { stage: "Contract", status: "Not Started", cls: "__TWPFX__bg-system-surface-soft __TWPFX__text-system-text-mute", icon: "__TWPFX__i-tabler-minus" }] },
        ],
      },
      // ----- Pages 3 & 4: Create Offer wizard (specs page-03 / page-04) -----
      wiz: {
        step: 1,
        menu: null,
        steps: ["Offer Setup", "Salary & Income", "Offer Terms", "Preview Offer", "Send Offer"],
        customers: [{ label: "PT Huawei Device" }, { label: "PT Telkom Indonesia" }, { label: "PT Astra International" }],
        sites: [{ label: "Jakarta Pusat" }, { label: "Bandung" }, { label: "Surabaya" }],
        currencies: [{ label: "IDR - Indonesian Rupiah" }, { label: "USD - US Dollar" }],
        wageTypes: [{ label: "Monthly" }, { label: "Daily" }],
        customer: "",
        position: "",
        department: "",
        site: "",
        contractType: "fixed",
        contractTypes: [
          { id: "fixed", label: "Fixed-Term", desc: "PKWT with a set end date" },
          { id: "partnership", label: "Partnership", desc: "Kemitraan agreement" },
          { id: "daily", label: "Daily Worker", desc: "Paid per working day" },
          { id: "permanent", label: "Permanent", desc: "PKWTT without end date" },
        ],
        salaryTab: 0,
        currency: "",
        salary: "",
        wageType: "",
        days: "",
        payday: "",
        currencyConv: false,
        allowances: [{ label: "Transportation", type: "Fixed Monthly", amount: "700000", desc: "Subject to policies" }],
      },
      // ----- Pages 5 & 6: Candidates grid / directory (specs page-05 / page-06) -----
      p56: { q: "", page: 2 },
      p5: {
        showFilters: true,
        sel: null,
        name: "",
        cid: "",
        phone: "",
        email: "",
        loc: "",
        cands: [
          { id: "CD-01", name: "Adi Rahman", headline: "Backend Engineer", match: 72, loc: "Jakarta", exp: "6 Years 7 Months", phone: "+62 812 1111 2201", email: "adi.rahman@mail.com", salary: "IDR 12.000.000", expTitle: "Backend Engineer", expCo: "PT Nusantara Digital, 2019 - now" },
          { id: "CD-02", name: "Bella Hartono", headline: "Marketing Specialist", match: 88, loc: "Bandung", exp: "4 Years 2 Months", phone: "+62 813 2222 3302", email: "bella.hartono@mail.com", salary: "IDR 10.500.000", expTitle: "Marketing Specialist", expCo: "PT Kreasi Media, 2021 - now" },
          { id: "CD-03", name: "Chandra Wijaya", headline: "Data Analyst", match: 64, loc: "Surabaya", exp: "3 Years 1 Month", phone: "+62 815 3333 4403", email: "chandra.wijaya@mail.com", salary: "IDR 9.000.000", expTitle: "Data Analyst", expCo: "PT Sinar Data, 2022 - now" },
          { id: "CD-04", name: "Dina Puspita", headline: "QA Engineer", match: 91, loc: "Jakarta", exp: "5 Years 6 Months", phone: "+62 811 4444 5504", email: "dina.puspita@mail.com", salary: "IDR 11.000.000", expTitle: "QA Engineer", expCo: "PT Solusi Teknologi, 2020 - now" },
          { id: "CD-05", name: "Eko Saputra", headline: "DevOps Engineer", match: 57, loc: "Medan", exp: "2 Years 8 Months", phone: "+62 812 5555 6605", email: "eko.saputra@mail.com", salary: "IDR 13.500.000", expTitle: "DevOps Engineer", expCo: "PT Awan Nusantara, 2023 - now" },
          { id: "CD-06", name: "Fitri Ananda", headline: "Product Designer", match: 83, loc: "Jakarta", exp: "7 Years 3 Months", phone: "+62 817 6666 7706", email: "fitri.ananda@mail.com", salary: "IDR 14.000.000", expTitle: "Product Designer", expCo: "PT Desain Prima, 2018 - now" },
        ],
      },
      p6: {
        page: 1,
        fId: "",
        fName: "",
        fCity: "",
        sel: [],
        cityOpts: ["Jakarta, DKI Jakarta", "Bandung, Jawa Barat", "Surabaya, Jawa Timur", "Medan, Sumatera Utara"],
        actionMenu: [{ label: "View Profile" }, { label: "Open Resume" }, { divider: true }, { label: "Archive", isDangerous: true }],
        rows: [
          { id: "ID-CN-001", name: "Adi Rahman", city: "Jakarta, DKI Jakarta", country: "Indonesia", nat: "Indonesian", phone: "+62 812 1111 2201", email: "adi.rahman@mail.com" },
          { id: "ID-CN-002", name: "Bella Hartono", city: "Bandung, Jawa Barat", country: "Indonesia", nat: "Indonesian", phone: "+62 813 2222 3302", email: "bella.hartono@mail.com" },
          { id: "ID-CN-003", name: "Chandra Wijaya", city: "Surabaya, Jawa Timur", country: "Indonesia", nat: "Indonesian", phone: "+62 815 3333 4403", email: "chandra.wijaya@mail.com" },
          { id: "ID-CN-004", name: "Dina Puspita", city: "Jakarta, DKI Jakarta", country: "Indonesia", nat: "Indonesian", phone: "+62 811 4444 5504", email: "dina.puspita@mail.com" },
          { id: "ID-CN-005", name: "Eko Saputra", city: "Medan, Sumatera Utara", country: "Indonesia", nat: "Indonesian", phone: "+62 812 5555 6605", email: "eko.saputra@mail.com" },
        ],
      },
      // ----- Pages 7 & 8: Resume Builder (specs page-07 / page-08) -----
      rb: {
        sections: [
          { name: "Personal Information", icon: "__TWPFX__i-tabler-user", visible: true, preview: "Christopher Aditya, Jakarta based marketing specialist with 6+ years of experience across consumer tech brands." },
          { name: "Formal Education", icon: "__TWPFX__i-tabler-school", visible: true, preview: "BSc Communication, Universitas Indonesia (2014 - 2018), GPA 3.7 of 4.0." },
          { name: "Working Experience", icon: "__TWPFX__i-tabler-briefcase", visible: true, preview: "Senior Marketing Specialist, PT Huawei Device (2024 - now); Marketing Specialist, PT Elabram Systems (2021 - 2024)." },
          { name: "Additional Information", icon: "__TWPFX__i-tabler-info-circle", visible: true, preview: "Open to relocation within Greater Jakarta; available to start within 30 days." },
          { name: "Course", icon: "__TWPFX__i-tabler-notebook", visible: false, preview: "Digital Marketing Strategy, RevoU (2023)." },
          { name: "Skill", icon: "__TWPFX__i-tabler-bulb", visible: false, preview: "SEO and SEM, campaign analytics, copywriting, Figma basics." },
          { name: "Achievement", icon: "__TWPFX__i-tabler-award", visible: false, preview: "Best Regional Campaign 2023, 140% of lead target." },
        ],
        designCards: [
          { title: "Template", icon: "__TWPFX__i-tabler-file-text", rows: [{ label: "Resume Template", value: "Modern Professional" }, { label: "Page Size", value: "A4 (210 x 297 mm)" }] },
          { title: "Margin", icon: "__TWPFX__i-tabler-box-margin", rows: [{ label: "Top & Bottom", value: "Default" }, { label: "Side", value: "Default" }] },
          { title: "Spacing", icon: "__TWPFX__i-tabler-line-height", rows: [{ label: "Section Spacing", value: "50%" }, { label: "Line Spacing", value: "Default" }] },
          { title: "Customization", icon: "__TWPFX__i-tabler-adjustments", rows: [{ label: "Show Watermark", value: "Style 1" }] },
        ],
      },
      // ----- Pages 9 & 10: Bulk Send for Approval (specs page-09 / page-10) -----
      bulk: {
        sel: 0,
        lc: false,
        rc: false,
        tab: 0,
        zoom: 100,
        applyAll: true,
        version: "",
        approver1: "",
        approver2: "",
        menu: null,
        versions: [{ label: "V1 - Standard PKWT" }, { label: "V2 - With Allowance Rider" }],
        approvers: [{ label: "Nadia Kusuma (KAM)" }, { label: "Yoga Pratama (KAM)" }, { label: "Sinta Dewi (KAM)" }],
        cands: [
          { id: "B1", name: "Adi Rahman", role: "Backend Engineer", initials: "AR", st: { comp: "chip", label: "New" } },
          { id: "B2", name: "Bella Hartono", role: "Marketing Specialist", initials: "BH", st: { comp: "status", type: "Warning", label: "Extend" } },
          { id: "B3", name: "Chandra Wijaya", role: "Data Analyst", initials: "CW", st: { comp: "status", type: "Error", label: "Revision" } },
          { id: "B4", name: "Dina Puspita", role: "QA Engineer", initials: "DP", st: { comp: "status", type: "Info", label: "Request Change" } },
          { id: "B5", name: "Eko Saputra", role: "DevOps Engineer", initials: "ES", st: { comp: "chip", label: "New" } },
          { id: "B6", name: "Fitri Ananda", role: "Product Designer", initials: "FA", st: { comp: "status", type: "Warning", label: "Extend" } },
        ],
      },
      // ----- Pages 11 & 12: Employment Detail panel (specs page-11 / page-12) -----
      empStages: ["KA REVIEW", "KAM", "HOD", "KA SEND", "CANDIDATE", "ACTIVE"],
      emp: {
        ci: 0,
        tab: 0,
        menu: false,
        contracts: [
          {
            name: "Christopher Aditya Rama W.",
            empId: "ID: EL-CV2030999",
            company: "Current: PT Huawei Device",
            tenure: "Total: 0 Years 5 Months 1 Days",
            group: "Fixed-Term (PKWT)",
            groupRef: "Ref: 638/PKWT-PTES/001/VI/2024",
            action: "Actions",
            actionItems: [{ label: "Edit Contract" }, { label: "Download PDF" }, { divider: true }, { label: "Void Contract", isDangerous: true }],
            doneSteps: 6,
            sel: 0,
            versions: [
              { tag: "V2 - Amend", badge: "Current", no: "PTES.018/05-PTES/41747/XI/24", range: "01 Jan 25 - 31 Dec 25", flag: "(Ongoing)", flagCls: "__TWPFX__text-semantic-success", role: "Senior Marketing Specialist", salary: "IDR 13.000.000" },
              { tag: "V1 - Main", badge: "Previous", no: "638/PKWT-PTES/001/VI/2024", range: "01 Jul 24 - 31 Dec 24", flag: "(Ended)", flagCls: "__TWPFX__text-semantic-error", role: "Marketing Specialist", salary: "IDR 9.500.000" },
            ],
            blocks: [
              { icon: "__TWPFX__i-tabler-building", label: "Customer", value: "PT. Huawei Device" },
              { icon: "__TWPFX__i-tabler-file-invoice", label: "Contract Type", value: "Fixed-Term (PKWT)" },
              { icon: "__TWPFX__i-tabler-files", label: "Version Number", value: "V2 - Amend" },
              { icon: "__TWPFX__i-tabler-id", label: "Contract Number", value: "PTES.018/05-PTES/41747/XI/24" },
              { icon: "__TWPFX__i-tabler-calendar", label: "Period & Validity", value: "01 Jan 25 - 31 Dec 25 (Ongoing)" },
              { icon: "__TWPFX__i-tabler-briefcase", label: "Position", value: "Senior Marketing Specialist" },
              { icon: "__TWPFX__i-tabler-cash", label: "Salary", value: "IDR 13.000.000" },
              { icon: "__TWPFX__i-tabler-map-pin", label: "Site Location", value: "Jakarta Pusat" },
              { icon: "__TWPFX__i-tabler-circle-check", label: "Pipeline Stage", value: "Active", chip: true },
              { icon: "__TWPFX__i-tabler-clipboard-check", label: "Approval Status", value: "Approved", chip: true },
              { icon: "__TWPFX__i-tabler-file-check", label: "Version Status", value: "Active", chip: true },
              { icon: "__TWPFX__i-tabler-clock", label: "Created Date", value: "01 Nov 2024, 09:00", meta: "by Raihan Allaam" },
            ],
            snaps: [
              { strip: "MAIN RECORD", rows: [{ code: "CR02", label: "Final Version", signed: "Yes", at: "12 Nov 24, 10:15", latest: true }, { code: "CR01", label: "Signed Version", signed: "Yes", at: "02 Jun 24, 14:30" }] },
            ],
          },
          {
            name: "Bella Hartono",
            empId: "ID: EL-CV2031007",
            company: "Current: PT Telkom Indonesia",
            tenure: "Total: 1 Years 2 Months 9 Days",
            group: "Fixed-Term (PKWT)",
            groupRef: "Ref: 640/PKWT-PTES/007/VII/2024",
            action: "Next: Edit Contract",
            actionItems: [{ label: "Edit Contract" }, { label: "Download PDF" }, { divider: true }, { label: "Void Contract", isDangerous: true }],
            doneSteps: 1,
            sel: 0,
            versions: [{ tag: "V1 - Main", badge: "Current", no: "640/PKWT-PTES/007/VII/2024", range: "01 Jul 2024 - 31 Dec 2024", flag: "(Ongoing)", flagCls: "__TWPFX__text-semantic-success", role: "Marketing Specialist", salary: "IDR 9.500.000" }],
            blocks: [
              { icon: "__TWPFX__i-tabler-building", label: "Customer", value: "PT Telkom Indonesia" },
              { icon: "__TWPFX__i-tabler-file-invoice", label: "Contract Type", value: "Fixed-Term (PKWT)" },
              { icon: "__TWPFX__i-tabler-files", label: "Version Number", value: "V1 - Main" },
              { icon: "__TWPFX__i-tabler-id", label: "Contract Number", value: "640/PKWT-PTES/007/VII/2024" },
              { icon: "__TWPFX__i-tabler-calendar", label: "Period & Validity", value: "01 Jul 2024 - 31 Dec 2024 (Ongoing)" },
              { icon: "__TWPFX__i-tabler-briefcase", label: "Position", value: "Marketing Specialist" },
              { icon: "__TWPFX__i-tabler-cash", label: "Salary", value: "IDR 9.500.000" },
              { icon: "__TWPFX__i-tabler-clock", label: "Created Date", value: "20 Jun 2024, 14:10", meta: "by Raihan Allaam" },
            ],
            snaps: [
              { strip: "MAIN RECORD", rows: [{ code: "CR01", label: "Signed Version", signed: "Yes", at: "02 Jun 24, 14:30" }, { code: "CR02", label: "Correction Update", signed: "No", at: "05 Nov 24, 11:05" }, { code: "CR03", label: "Soft Edit Version", signed: "No", at: "08 Nov 24, 16:40" }, { code: "CR04", label: "Final Version", signed: "Yes", at: "12 Nov 24, 10:15", latest: true }] },
              { strip: "REQUEST CHANGE #1", rows: [{ code: "RC01", label: "Draft Revision", signed: "No", at: "18 Nov 24, 09:20" }] },
            ],
          },
        ],
      },
      tabs: [{ label: "Overview" }, { label: "Documents" }, { label: "Reports" }],
      searchQuery: "",
      showArchived: false,
      selectedIds: [],
      currentPage: 1,
      perPage: 5,
      showAddModal: false,
      showReminder: true,
      noteSaved: false,
      weeklyNote: "",
      panelCandidate: null,
      toast: { show: false, type: "Info", title: "", description: "" },
      toastTimer: null,
      confirmState: { open: false, title: "", message: "", action: "", payload: null },
      form: { name: "", email: "", phone: "", source: "Referral", notifyEmail: true },
      // Shipped design-system assets only (see catalog "Files:" lines):
      illos: {
        welcome: require("~/design-system/assets/characters/tutor-1.svg"),
        emptySearch: require("~/design-system/assets/characters/search-1.svg"),
        approved: require("~/design-system/assets/characters/success-1.svg"),
        matching: require("~/design-system/assets/icons-custom/matching.svg"),
        emptyData: require("~/design-system/assets/option-menus/empty-data.svg"),
        emptyDocs: require("~/design-system/assets/icons-custom/file-documents.svg"),
      },
      docIcons: {
        pdf: require("~/design-system/assets/icons-custom/filetype-pdf.svg"),
        doc: require("~/design-system/assets/icons-custom/filetype-doc.svg"),
        docx: require("~/design-system/assets/icons-custom/filetype-doc.svg"),
        xls: require("~/design-system/assets/icons-custom/filetype-xls.svg"),
        xlsx: require("~/design-system/assets/icons-custom/filetype-xls.svg"),
        png: require("~/design-system/assets/icons-custom/filetype-png.svg"),
        jpg: require("~/design-system/assets/icons-custom/filetype-jpg.svg"),
        jpeg: require("~/design-system/assets/icons-custom/filetype-jpeg.svg"),
        zip: require("~/design-system/assets/icons-custom/filetype-zip.svg"),
        rar: require("~/design-system/assets/icons-custom/filetype-rar.svg"),
        fallback: require("~/design-system/assets/icons-custom/file-documents.svg"),
      },
      quickActions: [
        { img: require("~/design-system/assets/option-menus/compose-email.svg"), label: "Compose Email", desc: "Send updates to candidates" },
        { img: require("~/design-system/assets/option-menus/import-candidate.svg"), label: "Import Candidates", desc: "Bulk import from files" },
        { img: require("~/design-system/assets/option-menus/generate-resume.svg"), label: "Generate Resume", desc: "Create branded resumes" },
        { img: require("~/design-system/assets/option-menus/payroll.svg"), label: "Run Payroll", desc: "Process this month's payroll" },
      ],
      documents: [
        { name: "CV_Amelia_Putri.pdf", meta: "PDF · 1.2 MB" },
        { name: "Offer_Bagus_Santoso.doc", meta: "DOC · 84 KB" },
        { name: "Payroll_June_2026.xls", meta: "XLS · 312 KB" },
      ],
      activeFilters: [
        { id: 1, label: "Status: Active" },
        { id: 2, label: "Dept: Engineering" },
      ],
      kpis: [
        { label: "Open Positions", value: 24, icon: "__TWPFX__i-tabler-briefcase", trend: "+3 this week", trendType: "Success" },
        { label: "New Applicants", value: 128, icon: "__TWPFX__i-tabler-user-plus", trend: "+12%", trendType: "Success" },
        { label: "Interviews This Week", value: 16, icon: "__TWPFX__i-tabler-calendar-event", trend: "On track", trendType: "Info" },
        { label: "Offers Sent", value: 7, icon: "__TWPFX__i-tabler-mail", trend: "2 pending", trendType: "Warning" },
      ],
      reportMetrics: [
        { label: "Average time to hire", value: "18 days" },
        { label: "Offer acceptance rate", value: "82%" },
        { label: "Candidates per opening", value: "5.3" },
        { label: "Interview no-show rate", value: "6%" },
      ],
      candidates: [
        { id: 1, name: "Amelia Putri", role: "Product Designer", dept: "Design", applied: "2 Jul 2026", status: "Interview", statusType: "Info", score: 92, archived: false, email: "amelia.putri@email.com", phone: "+62 812 3456 7890", location: "Jakarta, Indonesia" },
        { id: 2, name: "Bagus Santoso", role: "Backend Engineer", dept: "Engineering", applied: "1 Jul 2026", status: "Offer", statusType: "Success", score: 88, archived: false, email: "bagus.santoso@email.com", phone: "+62 813 2345 6789", location: "Bandung, Indonesia" },
        { id: 3, name: "Citra Wulandari", role: "HR Business Partner", dept: "People", applied: "30 Jun 2026", status: "Screening", statusType: "Warning", score: 75, archived: false, email: "citra.wulandari@email.com", phone: "+62 815 6789 0123", location: "Surabaya, Indonesia" },
        { id: 4, name: "Dimas Prakoso", role: "Frontend Engineer", dept: "Engineering", applied: "29 Jun 2026", status: "Rejected", statusType: "Error", score: 54, archived: true, email: "dimas.prakoso@email.com", phone: "+62 811 9876 5432", location: "Yogyakarta, Indonesia" },
        { id: 5, name: "Erlangga Nugraha", role: "QA Engineer", dept: "Engineering", applied: "28 Jun 2026", status: "Interview", statusType: "Info", score: 81, archived: false, email: "erlangga.nugraha@email.com", phone: "+62 812 1122 3344", location: "Semarang, Indonesia" },
        { id: 6, name: "Farah Az-Zahra", role: "Talent Acquisition", dept: "People", applied: "27 Jun 2026", status: "Hired", statusType: "Brand", score: 95, archived: false, email: "farah.azzahra@email.com", phone: "+62 817 5566 7788", location: "Jakarta, Indonesia" },
        { id: 7, name: "Galih Permadi", role: "DevOps Engineer", dept: "Engineering", applied: "25 Jun 2026", status: "Screening", statusType: "Warning", score: 70, archived: false, email: "galih.permadi@email.com", phone: "+62 819 8899 0011", location: "Malang, Indonesia" },
      ],
      interviews: [
        { name: "Amelia Putri", role: "Product Designer", time: "09:30", status: "Confirmed", statusType: "Success" },
        { name: "Erlangga Nugraha", role: "QA Engineer", time: "11:00", status: "Confirmed", statusType: "Success" },
        { name: "Hana Ramadhani", role: "Data Analyst", time: "13:30", status: "Pending", statusType: "Warning" },
      ],
      activity: [
        { icon: "__TWPFX__i-tabler-user-plus", text: "Bagus Santoso moved to Offer stage", time: "10 min ago" },
        { icon: "__TWPFX__i-tabler-mail", text: "Consent email sent to Citra Wulandari", time: "32 min ago" },
        { icon: "__TWPFX__i-tabler-contract", text: "Offer letter signed by Farah Az-Zahra", time: "1 hr ago" },
        { icon: "__TWPFX__i-tabler-calendar-event", text: "Interview scheduled with Hana Ramadhani", time: "2 hr ago" },
      ],
    };
  },
  computed: {
    // ===== Sample pages: derived state (Fase 3) =====
    p1Rows() {
      const q = this.p1.q.trim().toLowerCase();
      let rows = this.candidates.filter((c) => !q || (c.name + " " + c.role + " " + c.dept).toLowerCase().includes(q));
      if (this.p1.sort !== "none") {
        const dir = this.p1.sort === "asc" ? 1 : -1;
        rows = rows.slice().sort((a, b) => dir * a.name.localeCompare(b.name));
      }
      return rows;
    },
    p1Pages() {
      return Math.max(1, Math.ceil(this.p1Rows.length / this.p1.perPage));
    },
    p1Paged() {
      const start = (Math.min(this.p1.page, this.p1Pages) - 1) * this.p1.perPage;
      return this.p1Rows.slice(start, start + this.p1.perPage);
    },
    p1AllSelected() {
      return this.p1Paged.length > 0 && this.p1Paged.every((c) => this.selectedIds.includes(c.id));
    },
    p2Rows() {
      const q = this.p2.q.trim().toLowerCase();
      let rows = this.p2.rows.filter((r) => !q || (r.name + " " + r.contact + " " + r.id).toLowerCase().includes(q));
      if (this.p2.sort !== "none") {
        const dir = this.p2.sort === "asc" ? 1 : -1;
        rows = rows.slice().sort((a, b) => dir * a.name.localeCompare(b.name));
      }
      return rows;
    },
    p2AllSelected() {
      return this.p2Rows.length > 0 && this.p2Rows.every((r) => this.p2.sel.includes(r.id));
    },
    p5Cards() {
      const q = (this.p56.q + " " + this.p5.name + " " + this.p5.loc).trim().toLowerCase();
      if (!q) return this.p5.cands;
      return this.p5.cands.filter((c) => (c.name + " " + c.headline + " " + c.loc).toLowerCase().includes(this.p5.name.trim().toLowerCase()) && (c.name + " " + c.headline + " " + c.loc).toLowerCase().includes(this.p5.loc.trim().toLowerCase()) && (c.name + " " + c.headline + " " + c.loc).toLowerCase().includes(this.p56.q.trim().toLowerCase()));
    },
    p6Rows() {
      return this.p6.rows.filter((r) => (!this.p6.fId || r.id.toLowerCase().includes(this.p6.fId.toLowerCase())) && (!this.p6.fName || r.name.toLowerCase().includes(this.p6.fName.toLowerCase())) && (!this.p6.fCity || r.city === this.p6.fCity));
    },
    p6AllSelected() {
      return this.p6Rows.length > 0 && this.p6Rows.every((r) => this.p6.sel.includes(r.id));
    },
    rbShown() {
      return this.rb.sections.filter((s) => s.visible);
    },
    rbHidden() {
      return this.rb.sections.filter((s) => !s.visible);
    },
    bulkSel() {
      return this.bulk.cands[this.bulk.sel] || { name: "-", role: "-" };
    },
    empC() {
      return this.emp.contracts[this.emp.ci];
    },
    empSwitchItems() {
      return this.emp.contracts.map(function (c, i) {
        return { label: c.name, id: i };
      });
    },
    filteredCandidates() {
      const q = this.searchQuery.trim().toLowerCase();
      return this.candidates.filter((c) => {
        if (!this.showArchived && c.archived) return false;
        if (!q) return true;
        return c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q);
      });
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredCandidates.length / this.perPage));
    },
    pagedCandidates() {
      const start = (this.currentPage - 1) * this.perPage;
      return this.filteredCandidates.slice(start, start + this.perPage);
    },
    allSelected() {
      return this.pagedCandidates.length > 0 && this.pagedCandidates.every((c) => this.selectedIds.includes(c.id));
    },
    panelTimelineEntries() {
      // composite-06 experience rows: { title, subtitle }
      return this.panelTimeline.map(function (t) {
        return { title: t.text, subtitle: t.time };
      });
    },
    panelTimeline() {
      if (!this.panelCandidate) return [];
      return [
        { icon: "__TWPFX__i-tabler-user-plus", text: "Application received via " + (this.panelCandidate.id % 2 ? "Job Portal" : "Referral"), time: this.panelCandidate.applied },
        { icon: "__TWPFX__i-tabler-clipboard-check", text: "Screening completed — " + this.panelCandidate.score + "% match score", time: this.panelCandidate.applied },
        { icon: "__TWPFX__i-tabler-calendar-check", text: "Current stage: " + this.panelCandidate.status, time: "Today" },
      ];
    },
  },
  watch: {
    searchQuery() {
      this.currentPage = 1;
    },
    showArchived() {
      this.currentPage = 1;
    },
    weeklyNote() {
      this.noteSaved = false;
    },
  },
  mounted() {
    this.esxPlaceFab();
    window.addEventListener("resize", this.esxPlaceFab);
  },
  beforeDestroy() {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    window.removeEventListener("resize", this.esxPlaceFab);
  },
  methods: {
    // Keep the FAB at the PAGE AREA's bottom-left corner. position:fixed is viewport-based,
    // so we measure this component's left edge and offset from it - the FAB then stays inside
    // the page screen regardless of the host app's sidebar width (or no sidebar at all).
    esxPlaceFab() {
      if (this.$el && this.$el.getBoundingClientRect) {
        this.fabLeft = Math.round(this.$el.getBoundingClientRect().left) + 24;
      }
    },
    notify(type, title, description) {
      this.toast = { show: true, type: type, title: title, description: description };
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toast.show = false;
      }, 4500);
    },
    openPanel(c) {
      this.panelCandidate = c;
    },
    closePanel() {
      this.panelCandidate = null;
    },
    advanceStage(c) {
      const ladder = ["Screening", "Interview", "Offer", "Hired"];
      const types = { Screening: "Warning", Interview: "Info", Offer: "Success", Hired: "Brand" };
      const i = ladder.indexOf(c.status);
      if (i === -1 || i === ladder.length - 1) return;
      c.status = ladder[i + 1];
      c.statusType = types[c.status];
      this.notify("Success", "Stage updated", c.name + " moved to " + c.status + ".");
    },
    askRejectCandidate(c) {
      this.confirmState = { open: true, title: "Reject candidate?", message: c.name + " will be marked as Rejected. You can still find them with the \"Show archived\" filter later.", action: "reject", payload: c.id };
    },
    askDeleteCandidate(c) {
      this.confirmState = { open: true, title: "Delete candidate?", message: c.name + " and their documents will be removed from this list. This demo action cannot be undone.", action: "delete-candidate", payload: c.id };
    },
    askDeleteDocument(index) {
      this.confirmState = { open: true, title: "Remove document?", message: this.documents[index].name + " will be removed from the list. This demo action cannot be undone.", action: "delete-document", payload: index };
    },
    confirmProceed() {
      const s = this.confirmState;
      if (s.action === "reject") {
        const c = this.candidates.find((x) => x.id === s.payload);
        if (c) {
          c.status = "Rejected";
          c.statusType = "Error";
          this.notify("Info", "Candidate rejected", c.name + " has been marked as Rejected.");
        }
        this.closePanel();
      } else if (s.action === "delete-candidate") {
        const c = this.candidates.find((x) => x.id === s.payload);
        this.candidates = this.candidates.filter((x) => x.id !== s.payload);
        this.selectedIds = this.selectedIds.filter((id) => id !== s.payload);
        if (this.panelCandidate && this.panelCandidate.id === s.payload) this.closePanel();
        if (c) this.notify("Info", "Candidate deleted", c.name + " has been removed.");
      } else if (s.action === "delete-document") {
        const d = this.documents[s.payload];
        this.documents.splice(s.payload, 1);
        if (d) this.notify("Info", "Document removed", d.name + " has been removed.");
      }
      this.confirmState = { open: false, title: "", message: "", action: "", payload: null };
    },
    toggleSelectAll(checked) {
      const ids = this.pagedCandidates.map((c) => c.id);
      if (checked) {
        ids.forEach((id) => {
          if (!this.selectedIds.includes(id)) this.selectedIds.push(id);
        });
      } else {
        this.selectedIds = this.selectedIds.filter((id) => !ids.includes(id));
      }
    },
    toggleRow(id) {
      const i = this.selectedIds.indexOf(id);
      if (i === -1) this.selectedIds.push(id);
      else this.selectedIds.splice(i, 1);
    },
    removeFilter(id) {
      this.activeFilters = this.activeFilters.filter((f) => f.id !== id);
    },
    submitAddCandidate() {
      if (!this.form.name || !this.form.email) return;
      const nextId = this.candidates.length ? Math.max.apply(null, this.candidates.map((c) => c.id)) + 1 : 1;
      this.candidates.unshift({
        id: nextId,
        name: this.form.name,
        role: "New Applicant",
        dept: "Unassigned",
        applied: "Today",
        status: "Screening",
        statusType: "Warning",
        score: 65,
        archived: false,
        email: this.form.email,
        phone: this.form.phone || "—",
        location: "—",
      });
      this.showAddModal = false;
      this.notify("Success", "Candidate added", this.form.name + " has been added to the pipeline.");
      this.form = { name: "", email: "", phone: "", source: "Referral", notifyEmail: true };
      this.currentPage = 1;
    },
    // ===== Sample pages: navigation + page actions (Fase 3) =====
    go(n) {
      this.fabOpen = false;
      if (n === 3) this.wiz.step = 1;
      if (n === 4) this.wiz.step = 2;
      if (n === 9) {
        this.bulk.lc = false;
        this.bulk.rc = false;
      }
      if (n === 10) {
        this.bulk.lc = true;
        this.bulk.rc = true;
      }
      if (n === 11) {
        this.emp.ci = 0;
        this.emp.tab = 0;
      }
      if (n === 12) {
        this.emp.ci = 1;
        this.emp.tab = 2;
      }
      this.viewId = n;
      if (typeof window !== "undefined") window.scrollTo(0, 0);
    },
    overlayInput(open) {
      if (!open) this.viewId = 0;
    },
    p1SortToggle() {
      this.p1.sort = this.p1.sort === "asc" ? "desc" : this.p1.sort === "desc" ? "none" : "asc";
    },
    p1ToggleAll(checked) {
      const ids = this.p1Paged.map((c) => c.id);
      if (checked) {
        ids.forEach((id) => {
          if (!this.selectedIds.includes(id)) this.selectedIds.push(id);
        });
      } else {
        this.selectedIds = this.selectedIds.filter((id) => !ids.includes(id));
      }
    },
    p2AddFilter(name) {
      const tag = name + ": Any";
      if (!this.p2.filters.includes(tag)) this.p2.filters.push(tag);
    },
    p2SortToggle() {
      this.p2.sort = this.p2.sort === "asc" ? "desc" : this.p2.sort === "desc" ? "none" : "asc";
    },
    p2ToggleAll(checked) {
      this.p2.sel = checked ? this.p2Rows.map((r) => r.id) : [];
    },
    p2ToggleRow(id) {
      if (this.p2.sel.includes(id)) {
        this.p2.sel = this.p2.sel.filter((x) => x !== id);
      } else {
        this.p2.sel.push(id);
      }
    },
    p2RowAction(item, row) {
      this.notify(item.isDangerous ? "Error" : "Info", item.label, row.name + " - demo action.");
    },
    wizGo(n) {
      if (n < 1 || n === this.wiz.step) return;
      if (n > 2) {
        this.notify("Info", this.wiz.steps[n - 1], "This sample implements steps 1-2 (specs page-03 / page-04).");
        return;
      }
      this.wiz.step = n;
      this.viewId = n === 1 ? 3 : 4;
    },
    wizNext() {
      if (this.wiz.step === 1) {
        this.wizGo(2);
      } else {
        this.notify("Info", "Offer Terms", "Steps 3-5 are outside this sample scope. (Demo)");
      }
    },
    wizAddRow() {
      this.wiz.allowances.push({ label: "", type: "", amount: "", desc: "" });
    },
    p5Clear() {
      this.p5.name = "";
      this.p5.cid = "";
      this.p5.phone = "";
      this.p5.email = "";
      this.p5.loc = "";
    },
    p6ToggleAll(checked) {
      this.p6.sel = checked ? this.p6Rows.map((r) => r.id) : [];
    },
    p6ToggleRow(id) {
      if (this.p6.sel.includes(id)) {
        this.p6.sel = this.p6.sel.filter((x) => x !== id);
      } else {
        this.p6.sel.push(id);
      }
    },
    p6RowAction(item, row) {
      if (item.label === "Open Resume") {
        this.go(7);
        return;
      }
      this.notify(item.isDangerous ? "Error" : "Info", item.label, row.name + " - demo action.");
    },
    rbToggle(section) {
      section.visible = !section.visible;
    },
    bulkRemove(i) {
      this.bulk.cands.splice(i, 1);
      if (this.bulk.sel >= this.bulk.cands.length) this.bulk.sel = Math.max(0, this.bulk.cands.length - 1);
    },
    bulkSend() {
      this.notify("Success", "Sent for approval", this.bulk.cands.length + " candidates routed to " + this.bulk.approver1 + ".");
      this.go(0);
    },
    empSwitch(item) {
      this.emp.ci = item.id;
    },
    empStep(dir) {
      const n = this.emp.contracts.length;
      this.emp.ci = (this.emp.ci + dir + n) % n;
    },
    docIcon(name) {
      const ext = (name.split(".").pop() || "").toLowerCase();
      return this.docIcons[ext] || this.docIcons.fallback;
    },
    formatSize(bytes) {
      if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + " MB";
      if (bytes >= 1024) return Math.round(bytes / 1024) + " KB";
      return bytes + " B";
    },
    addFiles(fileList) {
      const files = Array.prototype.slice.call(fileList || []);
      if (!files.length) return;
      files.forEach((f) => {
        const ext = (f.name.split(".").pop() || "").toUpperCase();
        this.documents.unshift({ name: f.name, meta: ext + " · " + this.formatSize(f.size) + " · just now" });
      });
      this.notify("Success", files.length > 1 ? files.length + " files added" : "File added", "Your upload now appears in Candidate Documents. (Local demo — nothing was sent.)");
    },
    onFilesPicked(e) {
      this.addFiles(e.target.files);
      e.target.value = "";
    },
    onDrop(e) {
      this.addFiles(e.dataTransfer && e.dataTransfer.files);
    },
  },
};
</script>

<style scoped>
/* Motion only — every color, space, radius, and type value comes from design-system tokens/classes. */
.es-fade-enter-active, .es-fade-leave-active { transition: opacity 0.2s ease; }
.es-fade-enter, .es-fade-leave-to { opacity: 0; }
.es-toast-pop-enter-active, .es-toast-pop-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.es-toast-pop-enter, .es-toast-pop-leave-to { opacity: 0; transform: translateY(-8px); }
/*
  Structural geometry + responsive collapses only (no visual styling):
  colors below come from design-system CSS variables, never hard-coded hex.
*/
.esx-fab {
  /* bottom-left of the PAGE AREA, not the viewport: `left` is set inline from fabLeft
     (component's measured left edge + 24px) so the FAB never overlaps the app sidebar. */
  position: fixed;
  left: 24px; /* fallback before mount; overridden by the inline style */
  bottom: 24px;
  z-index: 12000;
}
.esx-dd,
.esx-dd .es-menu__triggerwrap {
  display: block;
  width: 100%;
}
.esx-arrow {
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%, 18px 50%);
  padding: 10px 26px 10px 30px;
  min-height: 56px;
}
.esx-arrow--first {
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%);
  padding-left: 16px;
}
.esx-arrow--last {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 18px 50%);
  padding-right: 16px;
}
.esx-wizard {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
}
.esx-filtergrid {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  align-items: start;
}
.esx-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  align-items: start;
}
.esx-builder {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  flex: 1;
  min-height: 0;
}
.esx-bulk {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr) 290px;
  align-items: stretch;
}
.esx-bulk.esx-lc {
  grid-template-columns: 56px minmax(0, 1fr) 290px;
}
.esx-bulk.esx-rc {
  grid-template-columns: 300px minmax(0, 1fr) 56px;
}
.esx-bulk.esx-lc.esx-rc {
  grid-template-columns: 56px minmax(0, 1fr) 56px;
}
.esx-emp {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  align-items: start;
}
.esx-step-line {
  height: 2px;
  flex: 1 1 24px;
  margin-top: 13px;
}
.esx-dotline {
  border-left: 2px dashed var(--color-system-border-medium);
}
.esx-selrow {
  box-shadow: inset 3px 0 0 var(--color-brand-brand);
}
@media (max-width: 1180px) {
  .esx-rgrid4 {
    grid-template-columns: repeat(2, 1fr) !important;
  }
  .esx-bulk,
  .esx-bulk.esx-lc,
  .esx-bulk.esx-rc,
  .esx-bulk.esx-lc.esx-rc {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 1024px) {
  .esx-main-grid {
    grid-template-columns: minmax(0, 1fr) !important;
  }
  .esx-wizard,
  .esx-filtergrid,
  .esx-builder,
  .esx-emp {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 640px) {
  .esx-rgrid4,
  .esx-two-col,
  .esx-grid3 {
    grid-template-columns: minmax(0, 1fr) !important;
  }
}
</style>

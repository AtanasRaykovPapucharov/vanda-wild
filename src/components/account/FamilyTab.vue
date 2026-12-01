<template>
  <div>
    <PerkLock v-if="!auth.hasAllAccess" icon="sym_r_family_restroom" :text="$t('family.lock')" />

    <div class="row items-center justify-between q-mb-md">
      <div class="text-muted">{{ $t('family.lead') }}</div>
      <div class="count">{{ $t('family.count', { n: family.profiles.length, max: family.limit }) }}</div>
    </div>

    <div class="profiles">
      <div v-for="p in family.profiles" :key="p.id" class="profile glass" :style="{ '--c': p.color }">
        <button type="button" class="profile__face" :aria-label="$t('avatar.edit')" @click="openFace(p)">
          <UserAvatar :avatar="p.face" :seed="p.id" :name="p.name" :color="p.color" :size="84" :ring="p.color" :alt="p.name" />
          <span class="profile__brush"><q-icon name="sym_r_brush" size="16px" /></span>
        </button>
        <div class="profile__name ellipsis">{{ p.name }}</div>
        <div class="text-caption text-muted">{{ p.is_owner ? $t('family.you') : $t('family.reader') }}</div>
        <div class="profile__actions">
          <q-btn flat round dense icon="sym_r_face_retouching_natural" :aria-label="$t('avatar.edit')" @click="openFace(p)">
            <q-tooltip>{{ $t('avatar.edit') }}</q-tooltip>
          </q-btn>
          <q-btn flat round dense icon="sym_r_edit" :aria-label="$t('family.edit')" @click="openEdit(p)">
            <q-tooltip>{{ $t('family.edit') }}</q-tooltip>
          </q-btn>
          <q-btn
            v-if="!p.is_owner"
            flat
            round
            dense
            icon="sym_r_delete"
            :aria-label="$t('family.remove')"
            @click="confirmRemove(p)"
          />
        </div>
      </div>

      <button v-if="family.canAdd" type="button" class="profile profile--add" @click="openEdit(null)">
        <span class="profile__avatar"><q-icon name="sym_r_add" size="32px" /></span>
        <div class="profile__name">{{ $t('family.add') }}</div>
      </button>
    </div>

    <q-dialog v-model="dialog" class="gbh-dialog">
      <q-card class="edit glass-strong">
        <q-form @submit.prevent="save">
          <q-card-section>
            <div class="text-h6 font-display">{{ editing ? $t('family.edit') : $t('family.add') }}</div>
          </q-card-section>
          <q-card-section class="stack-form">
            <q-input
              v-model="form.name"
              outlined
              autofocus
              maxlength="40"
              :label="$t('family.name')"
              :rules="[(v) => !!v?.trim() || $t('family.nameRequired')]"
            />
            <q-checkbox v-if="!editing" v-model="form.consent" dense class="consent text-muted">
              {{ $t('family.consent') }}
              <router-link to="/privacy" target="_blank" @click.stop>{{ $t('family.consentLink') }}</router-link>
            </q-checkbox>
            <div class="text-caption text-muted">{{ $t('family.color') }}</div>
            <div class="colors">
              <button
                v-for="c in COLORS"
                :key="c"
                type="button"
                class="colors__item"
                :class="{ 'is-on': form.color === c }"
                :style="{ background: c }"
                :aria-label="c"
                @click="form.color = c"
              />
            </div>
          </q-card-section>
          <q-card-actions align="right" class="q-pa-md">
            <q-btn v-close-popup flat rounded no-caps :label="$t('books.cancel')" />
            <q-btn
              type="submit"
              unelevated
              rounded
              no-caps
              class="btn-gold"
              :label="$t('auth.save')"
              :loading="saving"
              :disable="!editing && !form.consent"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <AvatarBuilder v-model="faceOpen" :face="faceFor?.face" :seed="faceFor?.id || 'gbh'" :name="faceFor?.name" :persist="saveFace" />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth.js'
import { useFamilyStore, COLORS } from '@/stores/family.js'
import UserAvatar from '@/components/avatar/UserAvatar.vue'
import AvatarBuilder from '@/components/avatar/AvatarBuilder.vue'
import { useErrorText } from '@/composables/useErrorText.js'
import PerkLock from '@/components/PerkLock.vue'

const $q = useQuasar()
const { t } = useI18n()
const auth = useAuthStore()
const family = useFamilyStore()
const errorText = useErrorText()

const dialog = ref(false)
const saving = ref(false)
const editing = ref(null)
const form = reactive({ name: '', color: COLORS[0], consent: false })

// редакторът на лица
const faceOpen = ref(false)
const faceFor = ref(null)
function openFace(p) {
  faceFor.value = p
  faceOpen.value = true
}
async function saveFace(face) {
  try {
    await family.setFace(faceFor.value.id, face)
    $q.notify({ type: 'positive', message: t('avatar.saved') })
  } catch (e) {
    throw new Error(errorText(e))
  }
}

onMounted(() => family.load())

function openEdit(p) {
  editing.value = p
  Object.assign(form, p ? { name: p.name, color: p.color, consent: false } : {
    name: '',
    color: COLORS[family.profiles.length % COLORS.length],
    consent: false
  })
  dialog.value = true
}

async function save() {
  saving.value = true
  try {
    if (editing.value) {
      await family.update(editing.value.id, { name: form.name, color: form.color, avatar: editing.value.avatar })
      dialog.value = false
    } else {
      const created = await family.add({ name: form.name, color: form.color, avatar: 'sym_r_face', consent: form.consent })
      dialog.value = false
      openFace(created) // новият читател веднага си прави лице
    }
  } catch (e) {
    $q.notify({ type: 'negative', message: errorText(e) })
  } finally {
    saving.value = false
  }
}

function confirmRemove(p) {
  $q.dialog({
    title: t('family.removeTitle', { name: p.name }),
    message: t('family.removeText'),
    class: 'gbh-dialog',
    ok: { label: t('family.remove'), unelevated: true, rounded: true, noCaps: true, color: 'negative' },
    cancel: { label: t('books.cancel'), flat: true, rounded: true, noCaps: true }
  }).onOk(async () => {
    try {
      await family.remove(p.id)
    } catch (e) {
      $q.notify({ type: 'negative', message: errorText(e) })
    }
  })
}
</script>

<style lang="scss" scoped>
.consent {
  align-items: flex-start;
  line-height: 1.45;
  font-size: 0.88rem;
}

.count {
  font-weight: 700;
  font-size: 0.9rem;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);
}

.profiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 14px;
}

.profile {
  all: unset;
  box-sizing: border-box;
  position: relative;
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 22px 12px 14px;
  text-align: center;
  border-radius: 22px;

  &__face {
    all: unset;
    position: relative;
    cursor: pointer;
    border-radius: 50%;
    margin-bottom: 8px;
    transition: transform 0.25s var(--ease-out);

    &:hover,
    &:focus-visible {
      transform: translateY(-3px) scale(1.03);
    }

    &:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 6px;
    }
  }

  &__brush {
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: #24180a;
    background: var(--gold-grad);
    box-shadow: 0 0 0 3px var(--bg);
  }

  &__avatar {
    width: 84px;
    height: 84px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    margin-bottom: 8px;
  }

  &__name {
    font-weight: 700;
    max-width: 100%;
  }

  &__actions {
    display: flex;
    gap: 2px;
    margin-top: 4px;
  }

  &--add {
    --c: var(--line-strong);
    cursor: pointer;
    border: 1.5px dashed var(--line-strong);
    color: var(--muted);

    .profile__avatar {
      color: var(--text);
      background: var(--surface);
      box-shadow: none;
    }

    &:hover,
    &:focus-visible {
      border-color: var(--gold);
      color: var(--text);
    }
  }
}

.edit {
  width: 100%;
  max-width: 440px;
}

.colors {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.colors__item {
  all: unset;
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid transparent;
  box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.12);

  &.is-on {
    border-color: var(--text);
  }

  &:focus-visible {
    outline: 2px solid var(--gold);
  }
}
</style>

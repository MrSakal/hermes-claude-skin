import{host,PALETTE_AREA,THEMES_AREA}from '@hermes/plugin-sdk'
import*as hermesSdk from '@hermes/plugin-sdk'
import*as React from 'react'
const ID='claude-chat-look'
const STYLE_ID=`${ID}-styles`
const BUILD_ID='v1.0.0-beta.5'
const COMPOSER_WIDTH_STORAGE_KEY='composer-width'
const COMPOSER_WIDTH_STEPS=[['claude','Claude'],['claude-wide','Claude +20 %'],['claude-wider','Claude +40 %'],['hermes','Hermes']]
const COMPOSER_WIDTH_MODES=Object.fromEntries(COMPOSER_WIDTH_STEPS.map(([mode,label],step)=>
[mode,{label,next:COMPOSER_WIDTH_STEPS[(step+1)%COMPOSER_WIDTH_STEPS.length][0]}]))
const ASCII_BACKDROP_STORAGE_KEY='ascii-backdrop'
let pluginStorage=null
let skinStorageReady=false
const SYSTEM_FONT=`anthropic-sans, -apple-system, system-ui, "Segoe UI", sans-serif`
const CLAUDE_THEME={
name:'claude-chat',
label:'Claude Skin',
description:'Claude Code desktop look: warm ivory light, near-black dark',
colors:{
background:'#FAF9F5',
foreground:'#141413',
card:'#FFFFFF',
cardForeground:'#141413',
muted:'#F0EEE6',
mutedForeground:'#73726C',
popover:'#FFFFFF',
popoverForeground:'#141413',
primary:'#141413',
primaryForeground:'#FAF9F5',
secondary:'#F0EEE6',
secondaryForeground:'#141413',
accent:'#E8E6DC',
accentForeground:'#141413',
border:'#E8E6DC',
input:'#E8E6DC',
ring:'#D97757',
composerRing:'#DEDCD1',
destructive:'#B53333',
destructiveForeground:'#FFFFFF',
sidebarBackground:'#F5F4ED',
sidebarBorder:'#E8E6DC',
userBubble:'#F0EEE6',
userBubbleBorder:'#F0EEE6'
},
darkColors:{
background:'#151515',
foreground:'#F0EFEA',
card:'#20201F',
cardForeground:'#F0EFEA',
muted:'#1D1D1D',
mutedForeground:'#8C8C84',
popover:'#212121',
popoverForeground:'#F0EFEA',
primary:'#F0EFEA',
primaryForeground:'#151515',
secondary:'#212121',
secondaryForeground:'#F0EFEA',
accent:'#2A2A2A',
accentForeground:'#F0EFEA',
border:'#292929',
input:'#343434',
ring:'#D97757',
composerRing:'#4D4D4C',
destructive:'#E5534B',
destructiveForeground:'#FFFFFF',
sidebarBackground:'#111111',
sidebarBorder:'#292929',
userBubble:'#212121',
userBubbleBorder:'#212121'
},
darkTerminal:{
foreground:'#787C99',
cursor:'#C0CAF5',
selectionBackground:'#515C7E4D',
black:'#363B54',
red:'#F7768E',
green:'#73DACA',
yellow:'#E0AF68',
blue:'#7AA2F7',
magenta:'#BB9AF7',
cyan:'#7DCFFF',
white:'#787C99',
brightBlack:'#363B54',
brightRed:'#F7768E',
brightGreen:'#73DACA',
brightYellow:'#E0AF68',
brightBlue:'#7AA2F7',
brightMagenta:'#BB9AF7',
brightCyan:'#7DCFFF',
brightWhite:'#ACB0D0'
},
typography:{
fontSans:SYSTEM_FONT,
fontMono:`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
}
}
const MIC_MASK=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='black' d='M18.5848 13.4121C18.7715 12.9516 19.2961 12.7296 19.7567 12.916C20.217 13.1027 20.4391 13.6274 20.2528 14.0879C19.0405 17.0826 16.2438 19.2675 12.9003 19.6035V22C12.9003 22.4971 12.4969 22.9004 11.9999 22.9004C11.5029 22.9003 11.0995 22.497 11.0995 22V19.6035C7.75618 19.2673 4.96018 17.0823 3.74791 14.0879C3.56144 13.6272 3.78344 13.1026 4.244 12.916C4.70458 12.7298 5.22933 12.9517 5.41588 13.4121C6.46985 16.0157 9.02264 17.8496 12.0008 17.8496C14.9787 17.8493 17.531 16.0155 18.5848 13.4121ZM11.9999 1.34961C14.7061 1.34961 16.9003 3.5438 16.9003 6.25V10.7334C16.9003 13.4396 14.7061 15.6338 11.9999 15.6338C9.29371 15.6337 7.09947 13.4396 7.09947 10.7334V6.25C7.09947 3.54384 9.29372 1.34967 11.9999 1.34961ZM11.9999 3.15039C10.2878 3.15045 8.90025 4.53795 8.90025 6.25V10.7334C8.90025 12.4454 10.2878 13.8339 11.9999 13.834C13.7119 13.834 15.0995 12.4455 15.0995 10.7334V6.25C15.0995 4.53792 13.7119 3.15039 11.9999 3.15039Z'/%3E%3C/svg%3E")`
const RETURN_MASK=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 5v5a4 4 0 0 1-4 4H5'/%3E%3Cpath d='M9 10l-4 4 4 4'/%3E%3C/svg%3E")`
const SESSIONS_SWITCH_ICON=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M13.25 7.25c0 2.9-2.35 4.75-5.25 4.75-.75 0-1.45-.1-2.1-.35L2.75 13l.9-2.55C3.05 9.6 2.75 8.45 2.75 7.25 2.75 4.35 5.1 2.5 8 2.5s5.25 1.85 5.25 4.75z'/%3E%3C/svg%3E")`
const BOTS_SWITCH_ICON=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='2.75' y='5' width='10.5' height='8' rx='2'/%3E%3Cpath d='M8 5V2.75M1.25 8.5v1.5M14.75 8.5v1.5M6.25 10.75h3.5'/%3E%3Ccircle cx='8' cy='2.25' r='.5' fill='black'/%3E%3Ccircle cx='5.75' cy='8.25' r='.7' fill='black' stroke='none'/%3E%3Ccircle cx='10.25' cy='8.25' r='.7' fill='black' stroke='none'/%3E%3C/svg%3E")`
const WORKING_DOTS=['50% 0','100% 50%','50% 100%','0 50%']
.map(position=>`radial-gradient(circle, #D97757 1.3px, transparent 1.7px) ${position} / 4px 4px no-repeat`)
.join(', ')
const HERMES_RESTING_PLACEHOLDERS=[
"What are we building?",
"Give Hermes a task",
"What's on your mind?",
"Describe what you need",
"What should we tackle?",
"Ask anything",
"Start with a goal",
"Send a follow-up",
"Send follow-up",
"Add more context",
"Refine the request",
"What's next?",
"Keep it going",
"Push it further",
"Adjust or continue"
].map(text=>`[data-placeholder="${text}"]`).join(', ')
const $H="html[data-claude-chat-look='true']",$T=$H+'[data-hermes-theme]'
const GEOMETRY_CSS=`
${$H}{--cs-bar-height: 45px;--cs-bar-button-size: 28px;--cs-bar-button-radius: 8px;--cs-bar-icon-size: 20px;--cs-bar-controls-top: calc((var(--cs-bar-height) - 1px - var(--cs-bar-button-size)) / 2);--cs-bar-gap: 4px;--cs-app-switch-width: 70px;--cs-app-switch-padding: 1px;--cs-app-switch-radius: 7px;--cs-app-switch-segment-width: 34px;--cs-app-switch-segment-height: 26px;--cs-app-switch-segment-radius: 6px;--cs-menu-radius: 14px;--cs-menu-padding: 6px;--cs-menu-item-height: 28px;--cs-menu-item-padding: 4px 12px;--cs-menu-item-radius: 8px;--cs-menu-label-padding: 4px 12px;--cs-menu-separator-margin: 4px 10px;--cs-bar-padding-top: 8px;--cs-bar-padding-bottom: 9px;--titlebar-control-size: var(--cs-bar-button-size);--titlebar-control-height: var(--cs-bar-button-size);}
`
const BROWSER_PALETTE_CSS=`${GEOMETRY_CSS} ${$H}{--cs-quiet-fill-hover: color-mix(in srgb, var(--cs-ink, currentColor) 5%, transparent);--cs-fill-control: color-mix(in srgb, var(--cs-ink, currentColor) 10%, transparent);--cs-quiet-fill-on: color-mix(in srgb, var(--cs-ink, currentColor) 10%, transparent);--cs-fill-field: color-mix(in srgb, #FFFFFF 50%, transparent);--cs-hairline: color-mix(in srgb, var(--cs-ink, currentColor) 10%, transparent);--cs-hairline-strong: color-mix(in srgb, var(--cs-ink, currentColor) 20%, transparent);}
${$H}[data-hermes-mode='dark']{--cs-quiet-fill-hover: color-mix(in srgb, var(--cs-ink, currentColor) 7.5%, transparent);--cs-quiet-fill-on: color-mix(in srgb, var(--cs-ink, currentColor) 15%, transparent);--cs-fill-field: color-mix(in srgb, var(--cs-ink, currentColor) 5%, transparent);}
${$H}[data-hermes-theme='claude-chat']{--cs-tone-141413: #FAF9F5;--cs-tone-202020: #FFFFFF;--cs-tone-313130: #F0EEE6;--cs-tone-333332: #E8E6DC;--cs-tone-333333: #F0EEE6;--cs-tone-2b2b2b: #E8E6DC;--cs-tone-2d2d2d: #E8E6DC;--cs-tone-4a4a48: #E8E6DC;--cs-tone-a5a49a: #73726C;--cs-tone-ec7e7e: #B53333;--cs-tone-ffffff: #141413;--cs-status-awaiting: #FAB219;--cs-status-ready: #2A78D6;}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--cs-tone-141413: #141413;--cs-tone-202020: #202020;--cs-tone-2b2b2b: #2B2B2B;--cs-tone-2d2d2d: #2D2D2D;--cs-tone-313130: #313130;--cs-tone-333332: #333332;--cs-tone-333333: #333333;--cs-tone-4a4a48: #4A4A48;--cs-tone-a5a49a: #A5A49A;--cs-tone-ec7e7e: #EC7E7E;--cs-tone-ffffff: #FFFFFF;}
${$H}:not([data-hermes-theme='claude-chat']){--cs-tone-141413: var(--dt-primary-foreground, Canvas);--cs-tone-202020: var(--dt-popover, var(--ui-widget-surface-background, Canvas));--cs-tone-2b2b2b: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-tone-2d2d2d: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-tone-313130: var(--ui-row-hover-background, rgb(128 128 128 / 12%));--cs-tone-333332: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-tone-333333: var(--ui-row-hover-background, rgb(128 128 128 / 12%));--cs-tone-4a4a48: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-tone-a5a49a: var(--ui-text-secondary, currentColor);--cs-tone-ec7e7e: var(--dt-destructive, #D00E17);--cs-tone-ffffff: var(--dt-primary, CanvasText);--cs-profile-hover: var(--ui-row-hover-background, rgb(128 128 128 / 12%));--cs-card-bg: var(--ui-editor-surface-background, Canvas);--cs-card-edge: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-file-tab: var(--ui-row-active-background, rgb(128 128 128 / 20%));--cs-file-divider: var(--ui-stroke-tertiary, rgb(128 128 128 / 18%));--cs-filter-bg: var(--ui-control-background, transparent);--cs-filter-edge: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-card-gap: 0px;--cs-card-radius: 0px;--cs-card-top: calc(var(--cs-bar-height) - 1px);--cs-composer-edge: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-composer-bg: var(--ui-editor-surface-background, Canvas);--cs-composer-well: transparent;--cs-menu-bg: var(--dt-popover, var(--ui-widget-surface-background, Canvas));--cs-menu-edge: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-menu-check: var(--dt-primary, CanvasText);--cs-menu-hover: var(--ui-row-hover-background, rgb(128 128 128 / 12%));--cs-menu-highlight: var(--cs-menu-hover);--cs-solid-hover: var(--ui-row-hover-background, rgb(128 128 128 / 12%));--cs-menu-shadow: rgb(0 0 0 / 25%);--cs-pane-active: var(--ui-row-active-background, rgb(128 128 128 / 20%));--cs-pane-active-glyph: var(--dt-primary, CanvasText);--cs-search-bg: var(--ui-editor-surface-background, Canvas);--cs-search-edge: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-search-text: var(--ui-text-tertiary, currentColor);--cs-switch-thumb: var(--ui-row-active-background, rgb(128 128 128 / 20%));--cs-switch-track: var(--ui-row-hover-background, rgb(128 128 128 / 12%));--cs-rail-divider: var(--ui-stroke-tertiary, rgb(128 128 128 / 18%));--cs-rail-ink: var(--ui-text-secondary, currentColor);--cs-tool-card: var(--ui-stroke-secondary, rgb(128 128 128 / 28%));--cs-quiet-hover: color-mix(in srgb, var(--cs-ink, currentColor) 7.5%, transparent);}
${$H}[data-hermes-theme^='claude-chat-accent-']{--cs-card-bg: #FAF9F5;--cs-card-edge: #DEDCD1;--cs-file-tab: #E8E6DC;--cs-file-divider: #DEDCD1;--cs-filter-bg: #FFFFFF;--cs-filter-edge: #DEDCD1;--cs-card-gap: 6px;--cs-card-radius: 12px;--cs-card-top: var(--cs-bar-height);--cs-composer-edge: #DEDCD1;--cs-composer-bg: #FFFFFF;--cs-composer-well: #F5F4ED;--cs-menu-bg: #FFFFFF;--cs-menu-edge: #DEDCD1;--cs-menu-hover: var(--cs-menu-highlight);--cs-menu-highlight: #E8E6DC;--cs-solid-hover: #F0EEE6;--cs-menu-shadow: rgb(20 20 19 / 12%);--cs-pane-active: color-mix(in srgb, var(--dt-primary, #2A74CD) 14%, transparent);--cs-pane-active-glyph: var(--dt-primary, #1F5FAD);--cs-menu-check: var(--dt-primary, #2A74CD);--cs-accent: var(--dt-primary, #2A74CD);--cs-focus-glow: color-mix(in srgb, var(--dt-primary, #2A74CD) 52%, transparent);--cs-code-text: #141413;--cs-search-bg: #FFFFFF;--cs-search-edge: #DEDCD1;--cs-search-text: #73726C;--cs-switch-thumb: #FFFFFF;--cs-switch-track: #D6D4C9;--cs-rail-divider: rgb(31 30 29 / 8%);--cs-rail-ink: #575653;--cs-tool-card: #E6E4DA;--cs-quiet-hover: rgb(20 20 19 / 5%);}
${$H}[data-hermes-theme^='claude-chat-accent-'][data-hermes-mode='dark']{--cs-card-bg: #1E1E1D;--cs-card-edge: #30302E;--cs-file-tab: #2A2A28;--cs-file-divider: #2C2C2A;--cs-filter-bg: #141413;--cs-filter-edge: #373736;--cs-composer-edge: #373736;--cs-composer-bg: #20201F;--cs-composer-well: #141413;--cs-menu-bg: #20201F;--cs-menu-edge: #373736;--cs-menu-hover: var(--cs-menu-highlight);--cs-menu-highlight: #313130;--cs-solid-hover: #2A2A29;--cs-menu-shadow: rgb(0 0 0 / 48%);--cs-pane-active: color-mix(in srgb, var(--dt-primary, #6BA5E7) 22%, transparent);--cs-pane-active-glyph: var(--dt-primary, #6BA5E7);--cs-menu-check: var(--dt-primary, #6BA5E7);--cs-accent: var(--dt-primary, #6BA5E7);--cs-focus-glow: color-mix(in srgb, var(--dt-primary, #6BA5E7) 58%, transparent);--cs-code-text: #F6F5F3;--cs-search-bg: #252524;--cs-search-edge: #373736;--cs-search-text: #898781;--cs-switch-thumb: #FAF9F5;--cs-switch-track: #3D3D3A;--cs-rail-divider: rgb(255 255 255 / 7%);--cs-rail-ink: #A5A49A;--cs-tool-card: #30302E;--cs-quiet-hover: rgb(250 249 245 / 7.5%);}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--cs-browser-tab: #111111;--cs-browser-divider: #292929;--cs-rail-divider: #292929;}
${$H}[data-hermes-theme='claude-chat']{--ui-inline-code-background: #F0EEE6;--ui-inline-code-foreground: #B5482E;--cs-composer-edge: #DEDCD1;--cs-composer-bg: #FFFFFF;--cs-composer-well: transparent;--cs-search-bg: #FFFFFF;--cs-search-edge: #E8E6DC;--cs-profile-hover: #F0EEE6;--cs-peek-lift: 0 0 0 .5px #0000000f, 0 4px 12px #0000000f, 0 16px 40px #00000014;--cs-pane-active: #DCE8F7;--cs-pane-active-glyph: #1F5FAD;--cs-switch-track: #F0EEE6;--cs-switch-thumb: #FFFFFF;--cs-menu-bg: #FFFFFF;--cs-menu-edge: #E8E6DC;--cs-menu-hover: var(--cs-menu-highlight);--cs-solid-hover: #F0EEE6;--cs-menu-check: #2A74CD;--cs-menu-shadow: rgb(20 20 19 / 12%);--cs-rail-ink: #52514E;--cs-rail-hover: color-mix(in srgb, var(--cs-ink) 5%, transparent);--cs-rail-active: color-mix(in srgb, var(--cs-ink) 10%, transparent);--cs-quiet-hover: rgb(0 0 0 / 5%);}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--ui-inline-code-background: #212121;--ui-inline-code-foreground: #EC7151;--cs-composer-edge: #373736;--cs-composer-bg: #20201F;--cs-composer-well: #252524;--ui-row-hover-background: #1F1F1F;--ui-row-active-background: #343434;--cs-pressed: #343434;--cs-rail-hover: #232323;--cs-rail-active: #343434;--cs-peek-lift: 0 0 0 .5px #ffffff14, 0 4px 12px #0006, 0 16px 40px #00000080;--cs-search-bg: #1D1D1D;--cs-search-edge: #343434;--cs-profile-hover: #232323;--cs-pane-active: #032042;--cs-rail-ink: #C3C2B7;--cs-search-text: #898781;--cs-pane-active-glyph: #66A7E7;--cs-switch-track: #1D1D1D;--cs-switch-thumb: #343434;--cs-menu-bg: #20201F;--cs-menu-edge: #373736;--cs-menu-hover: var(--cs-menu-highlight);--cs-solid-hover: #2C2C2B;--cs-menu-check: #2A74CD;--cs-menu-shadow: rgb(0 0 0 / 45%);--cs-quiet-hover: rgb(255 255 255 / 7.5%);--cs-terminal-canvas: #101010;--cs-terminal-ink: #E8E6E3;--cs-terminal-prompt: #B8B5AE;--cs-terminal-marker: #6E6B64;--cs-terminal-dim: #8A8782;}
${$H}[data-hermes-theme='claude-chat']{--theme-control-hover-accent-mix: 0%;--theme-control-active-accent-mix: 0%;--ui-text-secondary: #52514E;--ui-stroke-primary: rgb(0 0 0 / 20%);--ui-stroke-secondary: rgb(0 0 0 / 10%);--ui-control-active-background: rgb(0 0 0 / 5%);--chrome-action-hover: rgb(0 0 0 / 5%);--cs-accent: #2A74CD;--cs-focus-glow: rgb(24 79 149 / 60%);--cs-menu-highlight: rgb(0 0 0 / 5%);--cs-menu-separator: rgb(0 0 0 / 10%);--cs-overlay-edge: 0 0 0 1px rgb(0 0 0 / 10%);--cs-overlay-shadow: rgb(0 0 0 / 8%);--cs-pop-shadow: 0 8px 24px rgb(0 0 0 / 12%), 0 2px 6px rgb(0 0 0 / 8%);--cs-backdrop: rgb(0 0 0 / 40%);--cs-scrollbar-thumb: rgb(31 30 29 / 35%);--cs-tip-fill: #20201F;--cs-tip-ring: rgb(255 255 255 / 10%);--cs-tip-ink: #F0EFEC;--cs-tip-ink-2: #C3C2B7;}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--ui-text-primary: #F0EFEC;--ui-text-secondary: #C3C2B7;--ui-text-tertiary: #898781;--ui-stroke-primary: rgb(255 255 255 / 20%);--ui-stroke-secondary: rgb(255 255 255 / 10%);--ui-control-active-background: rgb(255 255 255 / 7.5%);--chrome-action-hover: rgb(255 255 255 / 7.5%);--cs-menu-highlight: rgb(255 255 255 / 7.5%);--cs-menu-separator: rgb(255 255 255 / 10%);--cs-overlay-edge: inset 0 0 0 1px rgb(255 255 255 / 10%);--cs-overlay-shadow: rgb(0 0 0 / 24%);--cs-pop-shadow: 0 8px 24px rgb(0 0 0 / 32%), 0 2px 6px rgb(0 0 0 / 20%);--cs-backdrop: rgb(0 0 0 / 50%);--cs-scrollbar-thumb: rgb(222 219 209 / 35%);}
${$T}{[data-slot='composer-root'],[data-slot='composer-root'] > div:not([data-slot='composer-completion-drawer']),[data-slot='composer-surface'],[data-slot='composer-surface'] > [aria-hidden]{border-radius:16px!important;}
[data-slot='composer-surface']{border:1px solid var(--cs-composer-edge)!important;box-shadow:none!important;}
.aui-md :not(pre) > code{border-radius:4px!important;padding:1px 2px!important;font-size:calc(1em - 1px)!important;line-height:1.4!important;}}
`
const CLAUDE_TREE_DEPTH_CSS=Array.from({length:24},(_,depth)=>`html[data-claude-chat-look='true'][data-hermes-theme] [data-project-tree] [role='treeitem'][aria-level='${depth+1}'] > div { --cs-tree-depth: ${depth}; }`).join('\n')
const CLAUDE_CODE_LAYOUT_CSS=`${GEOMETRY_CSS} ${$T}{[data-tour='sessions-sidebar']{[data-sidebar='menu-button'],[class~='row-hover']{border-radius:8px!important;}
[data-tour^='sidebar-nav-']{font-size:14px!important;line-height:21px!important;font-weight:400!important;color:var(--cs-rail-ink,var(--cs-ink))!important;}
[data-sidebar='menu-button']:has([data-tour^='sidebar-nav-']){height:32px!important;min-height:32px!important;}
[data-sidebar='menu-item']:has([data-tour^='sidebar-nav-']){margin-bottom:1px;}
[data-sidebar='menu-button'][data-claude-has~="tour-sidebar-nav"]{padding-left:7px!important;column-gap:8px!important;}
[class~='group/section-label']{padding-bottom:1px!important;}
[data-sidebar='menu-button'][data-claude-has~="tour-sidebar-nav"] svg{width:20px!important;height:20px!important;}
[data-sidebar='menu-button'][data-claude-has~="tour-sidebar-nav"] .codicon{width:20px!important;height:20px!important;margin:0!important;font-size:20px!important;line-height:20px!important;color:var(--cs-rail-ink,var(--cs-ink))!important;}
[data-sidebar='menu-button'][data-claude-has~="tour-sidebar-nav-new-session"] .codicon{display:grid!important;width:20px!important;height:20px!important;margin:0!important;place-items:center;border-radius:50%;background:color-mix(in srgb,var(--cs-ink-3) 15%,transparent);font-size:14px!important;line-height:14px!important;}
[data-sidebar='menu-button'][data-claude-has~="tour-sidebar-nav-new-session"]:hover .codicon{background:color-mix(in srgb,var(--cs-ink-3) 25%,transparent);}
[data-sidebar='menu-button'][data-claude-has~="tour-sidebar-nav-new-session"] .codicon::before{content:'\\ea60'!important;}
[data-sidebar='menu-button'] [data-slot='kbd-group']{display:none!important;}
:is([data-tour='sidebar-nav-new-session'],[data-tour='sidebar-nav-cron'],[data-tour='sidebar-nav-scheduled']){font-size:0!important;}
[data-tour='sidebar-nav-new-session']::before{content:var(--cs-text-nav-new,'New');font-size:14px;}
:is([data-tour='sidebar-nav-cron'],[data-tour='sidebar-nav-scheduled'])::before{content:var(--cs-text-nav-scheduled,'Scheduled');font-size:14px;}
div[data-claude-has~="search-field"]{height:32px!important;min-height:32px!important;}
div[data-claude-has~="search-field"] > input{font-size:14px!important;}
div[data-claude-has~="search-field"] > input::placeholder{color:var(--cs-search-text,var(--cs-ink-3))!important;}}
[data-tour='sessions-sidebar'] [class~='row-hover'],[data-tour='sessions-sidebar'] .hover-marquee,[data-claude-account-text]{color:var(--cs-rail-ink,var(--cs-ink))!important;}
[data-tour='sessions-sidebar']{[data-sidebar='menu-button'] > .codicon{color:var(--cs-ink-2)!important;}
[data-slot='sidebar-content'] > div:has(> div > input[type='text']){order:-1;padding:8px 6.6px 6px 0.4px!important;}
div[data-claude-has~="search-field"]{display:flex!important;width:100%!important;max-width:none!important;border:1px solid var(--cs-search-edge)!important;border-radius:6px!important;background:var(--cs-search-bg)!important;}
[data-slot='sidebar-group']:has(.codicon-pin):not(:has(.row-hover)){display:none!important;}
[data-sessions-mode] > [data-slot='sidebar-group']:has(.group\\/cron),[data-sessions-mode] > [data-slot='sidebar-group'][class~='pb-1']:last-child:not([data-claude-has~="sidebar-group-kept"]),div:has(> [data-slot='profile-rail']){display:none!important;}}}
html:not([data-claude-chat-look='true']) [data-claude-account-row],html:not([data-claude-chat-look='true']) [data-claude-account-menu]{display:none!important;}
html:not([data-claude-chat-look='true']) [data-claude-nav-more],html:not([data-claude-chat-look='true']) [data-claude-sidebar-history],html:not([data-claude-chat-look='true']) [data-claude-sidebar-editor]{display:none!important;}
${$T}{[data-claude-nav-hidden]{display:none!important;}
[data-claude-account-menu][data-claude-more-menu]{min-width:200px;}
[data-claude-nav-more-button]{display:flex!important;width:100%;height:32px!important;align-items:center;gap:8px;border:0;background:transparent;border-radius:8px!important;color:var(--cs-ink-3)!important;font-size:14px!important;font-weight:400!important;text-align:left;cursor:pointer;}
[data-claude-nav-more-button] > .codicon{width:16px;height:16px;margin:0;font-size:16px;line-height:16px;color:var(--cs-ink-3);opacity:.5;}
[data-claude-nav-more-button]:is(:hover,[aria-expanded='true']){background:var(--cs-rail-hover,var(--cs-profile-hover))!important;}
[data-claude-nav-more-button][data-claude-current]{background:var(--cs-rail-active,var(--ui-row-active-background))!important;color:var(--cs-ink)!important;}
[data-claude-nav-more-button][data-claude-current] > .codicon{opacity:1;}
[data-claude-sidebar-editor]{position:fixed;inset:0;z-index:var(--z-modal,130);display:grid;place-items:center;background:rgb(0 0 0 / 45%);}
[data-claude-sidebar-editor-panel]{box-sizing:border-box;width:320px;padding:18px 18px 14px;border:1px solid var(--cs-menu-edge);border-radius:12px;background:var(--cs-menu-bg);color:var(--cs-ink);box-shadow:0 16px 48px var(--cs-menu-shadow);font-size:14px;}
[data-claude-sidebar-editor-head]{display:flex;align-items:center;justify-content:space-between;}
[data-claude-sidebar-editor-head] > h2{margin:0;font-size:18px;font-weight:600;}
[data-claude-sidebar-editor-close]{display:grid;width:24px;height:24px;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--cs-ink-2);cursor:pointer;}
[data-claude-sidebar-editor-close]:hover{background:var(--cs-menu-hover);}
[data-claude-sidebar-editor-panel] > p{margin:4px 0 14px;color:var(--cs-ink-2);font-size:13px;}
[data-claude-sidebar-editor-rows]{display:grid;gap:2px;}
[data-claude-sidebar-editor-row]{display:flex;height:26px;align-items:center;gap:10px;cursor:pointer;}
[data-claude-sidebar-editor-row] > input{width:14px;height:14px;margin:0;accent-color:var(--cs-menu-check);cursor:pointer;}
[data-claude-sidebar-editor-row]:has(> input:disabled){opacity:.5;cursor:default;}
[data-claude-sidebar-editor-row]{> input:disabled{cursor:default;}
> .codicon{width:14px;font-size:14px;color:var(--cs-ink-2);}}
[data-claude-sidebar-editor-foot]{display:flex;justify-content:flex-end;margin-top:16px;}
[data-claude-sidebar-editor-done]{height:28px;padding:0 14px;border:0;border-radius:8px;background:var(--cs-tone-ffffff);color:var(--cs-tone-141413);font:inherit;font-size:13px;font-weight:500;cursor:pointer;}
[data-titlebar-cluster] button[aria-label='Open settings']{display:none!important;}
[data-slot='statusbar'] [data-slot='connection-switcher']{position:fixed!important;top:auto!important;bottom:0!important;left:0!important;width:1px!important;min-width:0!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important;pointer-events:none!important;}}
html[data-claude-gateway-proxy] [data-radix-popper-content-wrapper]:has([role='menu']){opacity:0!important;}
html:not([data-claude-chat-look='true']) [data-claude-pane-tools]{display:none!important;}
${$T}{[data-claude-pane-tools]{display:flex;align-items:center;gap:var(--cs-bar-gap);padding-right:13px;-webkit-app-region:no-drag;}
[data-claude-pane-tool] > .codicon{font-size:16px;}
[data-tour='sessions-sidebar']{.group\\/workspace button > span.uppercase,[class~='group/section-label'] > span:first-child,[class~='group/section-label'] > span:first-child > span:last-child{font-size:13px!important;line-height:20px!important;font-weight:400!important;letter-spacing:normal!important;text-transform:none!important;color:var(--cs-ink-3)!important;}
[class~='group/section']{box-sizing:border-box;height:28px;align-items:center!important;padding-block:0!important;}
[class~='group/workspace'][class~='select-none'][class~='pt-2']{box-sizing:border-box;flex-shrink:0;align-items:center!important;height:28px;margin-top:8px;padding:0 8px!important;}
:is([class~='group/section'],[class~='group/workspace'][class~='select-none']){> div:last-child > :is(button,[class~='size-6']),> button[data-slot='tooltip-trigger']{width:24px!important;height:24px!important;border-radius:6px!important;opacity:0;transition:opacity 120ms cubic-bezier(.32,.72,0,1);}
&:is(:hover,:has(:focus-visible),:has(> div:last-child [aria-expanded='true'],> button[data-slot='tooltip-trigger'][data-state='open'])){> div:last-child > :is(button,[class~='size-6']),> button[data-slot='tooltip-trigger']{opacity:1;}}}
[class~='group/workspace'][class~='select-none'][class~='pt-2'] span[aria-hidden='true'][class~='h-px']{visibility:hidden;}
[class~='group/workspace'][class~='select-none'][class~='pt-2'] button[aria-expanded='false'] > i.codicon-chevron-right{opacity:1;}
[class~='group/workspace'][class~='select-none'][class~='pt-2']:hover span[class~='uppercase']{color:var(--cs-rail-ink,var(--cs-ink-2))!important;}
[class~='group/workspace'] button:is([aria-label='Hide Earlier today sessions'],[aria-label='Show Earlier today sessions']) > span[class~='uppercase']{font-size:0!important;}
[class~='group/workspace'] button:is([aria-label='Hide Earlier today sessions'],[aria-label='Show Earlier today sessions']) > span[class~='uppercase']::before{content:var(--cs-text-today,'Today');font-size:13px;}}
[data-tree-group] aside .justify-center > span.uppercase{font-size:13px!important;font-weight:400!important;letter-spacing:normal!important;text-transform:none!important;}
[data-claude-pane-tool] > svg[data-claude-pane-glyph]{width:var(--cs-bar-icon-size);height:var(--cs-bar-icon-size);flex:none;}
[data-claude-pane-tools] > :is([data-claude-pane-tool='terminal'],[data-claude-pane-tool='diff'],[data-claude-pane-tool='globe'],[data-claude-pane-tool='folder'],[data-claude-pane-tool='more']){display:none!important;}
[data-claude-side-tabs]{position:fixed;top:calc((var(--cs-bar-height,45px) - var(--cs-bar-button-size,28px)) / 2);z-index:30;display:flex;align-items:center;gap:4px;min-width:0;height:var(--cs-bar-button-size,28px);overflow:hidden;-webkit-app-region:no-drag;}
[data-claude-side-tabs]{pointer-events:none;}
[data-claude-side-tabs] > :not([data-claude-side-tab-list]),[data-claude-side-tab-list] > :not([data-claude-lifted-slot]){pointer-events:auto;}
[data-claude-side-tab-list]{display:flex;align-items:center;gap:4px;min-width:0;}
[data-claude-side-tab]{display:inline-flex;align-items:center;gap:6px;flex:0 1 auto;min-width:0;max-width:180px;height:28px;padding:0 6px 0 8px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--cs-ink-2,var(--cs-ink));font-size:14px;cursor:pointer;> svg{width:16px;height:16px;flex:none;}
> span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
> [data-claude-tab-close]{width:14px;height:14px;opacity:0.7;}}
[data-claude-side-tab]:hover{background:var(--cs-quiet-hover);}
[data-claude-side-tab][aria-selected='true']{border-color:var(--cs-filter-edge,var(--cs-card-edge));background:var(--cs-filter-bg,var(--cs-pressed));color:var(--cs-ink);}
[data-claude-side-tab] > [data-claude-tab-close]:hover{opacity:1;}
[data-claude-picker-item][data-claude-tab-row]{grid-template-columns:16px minmax(0,1fr) auto 14px;}
[data-claude-tab-row] > [data-claude-tab-close]{width:14px;height:14px;visibility:visible;color:var(--cs-ink-3,var(--cs-ink));}
[data-claude-tab-row] [data-claude-menu-check]{display:block;width:14px;height:14px;color:var(--cs-menu-check);stroke-width:1.6;}
[data-claude-picker-room]{margin-right:var(--cs-panel-width)!important;}
&[data-claude-panel-frame] [data-claude-pane-tool='details']:not(#claude-details-tool){position:fixed!important;top:calc((var(--cs-bar-height,45px) - var(--cs-bar-button-size,28px)) / 2)!important;right:calc(var(--cs-panel-width) + 10px)!important;z-index:30!important;-webkit-app-region:no-drag;}
&[data-claude-expanded] [data-claude-pane-tool='details']:not(#claude-details-tool){display:none!important;}
[data-claude-details-hole]{display:none;}
&[data-claude-panel-frame]:not([data-claude-expanded]) [data-claude-details-hole]{display:block;position:fixed;top:calc((var(--cs-bar-height,45px) - var(--cs-bar-button-size,28px)) / 2);right:calc(var(--cs-panel-width) + 10px);width:var(--cs-bar-button-size,28px);height:var(--cs-bar-button-size,28px);pointer-events:none;-webkit-app-region:no-drag;}
&[data-claude-panel-frame] [data-claude-panel-pane]:not([data-claude-tab-hidden]):not(#claude-panel-frame){flex:0 0 var(--cs-panel-width)!important;width:var(--cs-panel-width)!important;min-width:0!important;max-width:none!important;}
[data-tree-split] > [data-claude-tab-hidden] + div:has(> [data-tree-group='grp-terminal']):not(#claude-terminal-fill){flex:1 1 0%!important;max-height:none!important;}
[data-claude-lifted-tabs]:not(#claude-lifted-tabs){position:fixed!important;top:calc((var(--cs-bar-height,45px) - var(--cs-bar-button-size,28px)) / 2)!important;left:var(--cs-lifted-left,0px)!important;z-index:30!important;max-width:var(--cs-lifted-max,50vw)!important;height:var(--cs-bar-button-size,28px)!important;display:flex!important;align-items:center!important;overflow:hidden!important;-webkit-app-region:no-drag;[role='tablist']{min-width:0!important;flex:0 1 auto!important;overflow:hidden!important;}}
[data-claude-lifted-tabs]:not(#claude-lifted-tabs) [role='tab'][aria-selected='true']:not(#claude-lifted-tab){height:var(--cs-bar-button-size,28px)!important;border:1px solid var(--cs-filter-edge,var(--cs-card-edge))!important;border-radius:8px!important;background:var(--cs-filter-bg,var(--cs-pressed))!important;box-sizing:border-box!important;padding:0 6px 0 8px!important;gap:6px!important;font-size:14px!important;font-weight:400!important;flex-shrink:1!important;min-width:0!important;max-width:100%!important;overflow:hidden!important;> .pane-tab-content{min-width:0!important;flex:1 1 0%!important;overflow:hidden!important;}
&:not([data-claude-blank]) > .pane-tab-content span.truncate{font-size:14px!important;line-height:21px!important;font-weight:400!important;}
> span[data-claude-has~='tab-close']{position:static!important;inset:auto!important;display:flex!important;flex:none!important;width:14px!important;height:14px!important;opacity:0.7!important;pointer-events:auto!important;> button{width:14px!important;height:14px!important;min-width:0!important;padding:0!important;background:transparent!important;border-radius:0!important;color:var(--cs-ink-2,currentColor)!important;> svg{width:14px!important;height:14px!important;}}}}
[data-claude-lifted-tabs]:not(#claude-lifted-tabs) [role='tab']:not(#claude-lifted-tab) span.truncate::after{font-size:14px!important;}
[data-claude-lifted-tabs]:not(#claude-lifted-tabs) [role='tab']:not(#claude-lifted-tab)::before{content:''!important;display:block!important;position:static!important;flex:none;width:16px!important;height:16px!important;margin:0!important;background:currentColor!important;mask:var(--cs-lifted-icon) center / contain no-repeat;}
[data-claude-lifted-tabs]:not(#claude-lifted-tabs) [role='tab']:not(#claude-lifted-tab) > .pane-tab-content{padding:0!important;margin:0!important;}
:is([data-claude-lifted-tabs] ~ *,[data-claude-lifted-tabs]) button[aria-label='New tab'],[data-claude-lifted-tabs] ~ button[aria-label='New tab']{display:none!important;}
[data-claude-terminal-header='browser-actions'] [data-claude-terminal-action='close']{display:none!important;}
[data-claude-terminal-header='browser-actions'] [data-claude-expand-target='browser']{display:none!important;}
[data-claude-pane-tool='expand'][data-claude-wide]{display:inline-flex;align-items:center;gap:6px;width:auto!important;height:var(--cs-bar-button-size,28px)!important;padding:0 8px!important;font-size:14px;white-space:nowrap;> svg{width:16px;height:16px;}}
[data-claude-lifted-actions]:not(#claude-lifted-actions){position:fixed!important;top:calc((var(--cs-bar-height,45px) - var(--cs-bar-button-size,28px)) / 2)!important;right:var(--cs-lifted-actions-right,0px)!important;z-index:30!important;display:flex!important;gap:4px!important;-webkit-app-region:no-drag;> :is([data-claude-terminal-action='expand'],[data-claude-terminal-action='close']){display:none!important;}}
[data-tree-group='grp-terminal'] > [data-claude-bare-header]:not(#claude-bare-header):not(#claude-bare-row):not(#claude-terminal-rule){position:absolute!important;top:var(--cs-bar-height,45px)!important;left:0!important;right:0!important;border-top:1px solid var(--cs-file-divider,var(--cs-card-edge))!important;}
[data-tree-group='grp-terminal'] > [data-claude-bare-header] ~ [data-zone-body] [style*='anchor-name']{top:calc(var(--cs-bar-height,45px) + 12px - 34px)!important;left:4px!important;}
&[data-claude-panel-frame] [data-claude-changes-header]{height:36px!important;border-bottom:1px solid var(--cs-file-divider,var(--cs-card-edge));[data-claude-changes-title],[data-claude-changes-tools] > :is([data-claude-changes-action='expand'],[data-claude-changes-action='close']){display:none!important;}}
[data-claude-bare-header]:not(#claude-bare-header):not(#claude-bare-row){height:0!important;min-height:0!important;padding:0!important;border:0!important;overflow:visible!important;}
&[data-claude-terminal-parked] [data-persistent-terminal]{visibility:hidden!important;}
[data-claude-float-fold]:not(#claude-float-fold){flex:0 0 0px!important;width:0!important;min-width:0!important;max-width:0!important;overflow:visible!important;border:0!important;}
[data-claude-tab-hidden]{position:absolute!important;top:0!important;left:-30000px!important;width:640px!important;height:480px!important;pointer-events:none!important;}
[data-claude-floating-terminal]{position:fixed!important;top:var(--cs-float-top,56px)!important;left:var(--cs-float-left,248px)!important;z-index:35!important;display:flex!important;flex-direction:column!important;flex:none!important;box-sizing:border-box!important;width:var(--cs-float-width,320px)!important;min-width:0!important;max-width:none!important;height:var(--cs-float-height,240px)!important;border:1px solid var(--cs-card-edge,var(--cs-edge));border-radius:12px;background:var(--cs-card);box-shadow:var(--cs-pop-shadow);overflow:hidden!important;> [role='separator']{display:none!important;}
&::after{content:'';position:absolute;right:2px;bottom:2px;z-index:1;width:12px;height:12px;cursor:nwse-resize;background:currentColor;opacity:.5;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round'%3E%3Cpath d='M10.5 4.5 4.5 10.5M10.5 8 8 10.5'/%3E%3C/svg%3E") center / 12px no-repeat;}
> [data-tree-group]:not(#claude-floating-terminal){flex:1 1 auto!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;}
[data-claude-terminal-action='more']{display:none!important;}
> [data-tree-group] > [data-panel-header]{cursor:move;:is([data-zone-tabstrip],[role='tab']){cursor:move!important;}
[data-zone-tabstrip]{padding-left:8px!important;}
[data-zone-tabstrip]::before{content:'';flex:none;align-self:center;width:16px;height:16px;background:currentColor;opacity:.6;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='6' cy='4' r='1.1'/%3E%3Ccircle cx='10' cy='4' r='1.1'/%3E%3Ccircle cx='6' cy='8' r='1.1'/%3E%3Ccircle cx='10' cy='8' r='1.1'/%3E%3Ccircle cx='6' cy='12' r='1.1'/%3E%3Ccircle cx='10' cy='12' r='1.1'/%3E%3C/svg%3E") center / 16px no-repeat;}}
[data-claude-terminal-action='expand']{> svg{display:none!important;}
&::before{content:'';width:16px;height:16px;background:currentColor;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='2.75' y='3.25' width='10.5' height='9.5' rx='1.5'/%3E%3Cpath d='M9.75 3.25v9.5M4.25 8h3.5M6.25 6 8.25 8l-2 2'/%3E%3C/svg%3E") center / 16px no-repeat;}}}
&[data-claude-terminal-float] [data-pane-host='terminal']:not(#claude-floating-host){position:fixed!important;top:calc(var(--cs-float-top,56px) + 46px)!important;left:calc(var(--cs-float-left,248px) + 1px)!important;width:calc(var(--cs-float-width,320px) - 2px)!important;height:calc(var(--cs-float-height,240px) - 59px)!important;}
&[data-claude-terminal-float] [data-persistent-terminal]{z-index:36!important;}
[data-claude-terminal-header='add']{display:none!important;}
[data-claude-pane-picker]{position:fixed;right:0;z-index:20;box-sizing:border-box;width:var(--cs-panel-width);display:flex;align-items:center;justify-content:center;border-left:1px solid var(--cs-card-edge,var(--cs-edge));background:var(--cs-card-bg);background-image:linear-gradient(transparent calc(var(--cs-bar-height,45px) - 1px),var(--cs-edge) 0 var(--cs-bar-height,45px),transparent 0);}
[data-claude-picker-sash]{position:absolute;top:0;bottom:0;left:-4px;width:8px;cursor:col-resize;}
[data-claude-picker-list]{display:grid;gap:2px;width:min(260px,calc(100% - 32px));}
[data-claude-picker-item]{display:grid;grid-template-columns:16px minmax(0,1fr) auto;align-items:center;gap:8px;height:32px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--cs-ink);font-size:14px;text-align:left;cursor:pointer;}
[data-claude-picker-item] > svg{width:16px;height:16px;}
[data-claude-picker-item]:is(:hover,:focus-visible):not([aria-disabled='true']){background:var(--cs-quiet-hover);}
[data-claude-picker-item][aria-disabled='true']{opacity:0.45;cursor:default;}
[data-claude-picker-keys]{color:var(--cs-ink-3,color-mix(in srgb,var(--cs-ink) 55%,transparent));font-size:12px;}
[data-claude-side-pane]{position:fixed;right:0;z-index:20;box-sizing:border-box;width:var(--cs-panel-width);display:flex;flex-direction:column;padding-top:var(--cs-bar-height,45px);border-left:1px solid var(--cs-card-edge,var(--cs-edge));background:var(--cs-card-bg);background-image:linear-gradient(transparent calc(var(--cs-bar-height,45px) - 1px),var(--cs-edge) 0 var(--cs-bar-height,45px),transparent 0);color:var(--cs-ink);font-size:14px;}
[data-claude-side-empty]{display:flex;flex:1 1 auto;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:24px;text-align:center;> p{max-width:36ch;margin:0;font-size:13px;}
> p + p{font-size:12px;color:var(--cs-ink-3);}}
:is([data-claude-tasks],[data-claude-plan],[data-claude-runs]){display:flex;flex:1 1 auto;flex-direction:column;gap:12px;min-height:0;padding:12px;overflow-y:auto;}
[data-claude-plan-head]{display:flex;align-items:center;justify-content:space-between;padding:0 4px;font-size:13px;color:var(--cs-ink-3);font-variant-numeric:tabular-nums;}
[data-claude-plan-row],[data-claude-run-row]{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:10px;background:var(--cs-pressed,var(--cs-quiet-hover));font-size:13px;line-height:19px;color:var(--cs-ink);}
[data-claude-plan-row][data-status='completed'] > span:nth-child(2),[data-claude-plan-row][data-status='cancelled'] > span:nth-child(2){color:var(--cs-ink-3);text-decoration:line-through;}
[data-claude-plan-mark]{flex:none;color:var(--cs-ink-3);}
[data-claude-plan-row][data-status='in_progress'] [data-claude-plan-mark]{color:var(--cs-ink);}
[data-claude-plan-badge],[data-claude-run-meta]{margin-left:auto;flex:none;font-size:12px;color:var(--cs-ink-3);font-variant-numeric:tabular-nums;}
[data-claude-run-row][data-error='true'] [data-claude-run-meta]{color:var(--cs-tone-ec7e7e,var(--cs-danger));}
[data-claude-task-group]{display:grid;gap:6px;}
[data-claude-task-group-title]{display:flex;align-items:center;gap:6px;padding:4px;border:0;background:transparent;color:var(--cs-ink-3);font:inherit;font-size:13px;text-align:left;> svg{width:14px;height:14px;}
&[aria-expanded='false'] > svg{transform:rotate(-90deg);}}
button[data-claude-task-group-title]{cursor:pointer;}
[data-claude-task]{border-radius:10px;background:var(--cs-pressed,var(--cs-quiet-hover));}
[data-claude-task-head]{display:grid;grid-template-columns:14px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;min-height:44px;padding:0 14px;border:0;background:transparent;color:var(--cs-ink);font:inherit;text-align:left;cursor:pointer;> svg{width:14px;height:14px;color:var(--cs-ink-3);transform:rotate(-90deg);}
&[aria-expanded='true'] > svg{transform:none;}}
[data-claude-task-title]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-task-end]{color:var(--cs-ink-3);font-size:13px;font-variant-numeric:tabular-nums;&[data-tone='failed']{color:var(--cs-tone-ec7e7e,#EC7E7E);}}
[data-claude-task-detail]{display:grid;gap:6px;padding:0 14px 12px 38px;font-size:13px;color:var(--cs-ink-2,var(--cs-ink));}
[data-claude-task-line]{display:flex;gap:8px;> span:first-child{color:var(--cs-ink-3);}}
[data-claude-task-summary]{white-space:pre-wrap;}
[data-claude-task-output]{max-height:160px;margin:0;overflow:auto;font-family:var(--cs-mono,ui-monospace,monospace);font-size:12px;white-space:pre-wrap;}
[data-claude-task-stop]{justify-self:start;padding:2px 10px;border:1px solid var(--cs-card-edge,var(--cs-edge));border-radius:6px;background:transparent;color:var(--cs-ink);font:inherit;cursor:pointer;}
[data-claude-side-chat]{display:flex;flex:1 1 auto;flex-direction:column;min-height:0;}
[data-claude-side-chat-log]{display:flex;flex:1 1 auto;flex-direction:column;gap:10px;min-height:0;padding:16px;overflow-y:auto;line-height:1.5;}
[data-claude-side-chat-question]{align-self:flex-end;max-width:85%;padding:8px 12px;border-radius:12px;background:var(--cs-pressed,var(--cs-quiet-hover));white-space:pre-wrap;}
[data-claude-side-chat-answer]{white-space:pre-wrap;> :is(p,ul,ol,pre){margin:0;}
> * + *{margin-top:8px;}
> :is(ul,ol){padding-left:20px;white-space:normal;}
> :is(ul,ol) > li{white-space:pre-wrap;}
:is(p,li) > code{padding:1px 4px;border-radius:4px;background:var(--cs-pressed,var(--cs-quiet-hover));font-family:var(--cs-mono,ui-monospace,monospace);font-size:0.9em;}
> pre{padding:8px 10px;overflow-x:auto;border-radius:8px;background:var(--cs-pressed,var(--cs-quiet-hover));font-family:var(--cs-mono,ui-monospace,monospace);font-size:0.9em;white-space:pre;}
&[data-tone='failed']{color:var(--cs-tone-ec7e7e,#EC7E7E);}}
[data-claude-side-chat-composer]{display:flex;align-items:flex-end;gap:8px;margin:0 12px 12px;padding:8px 8px 8px 12px;border:1px solid var(--cs-card-edge,var(--cs-edge));border-radius:12px;}
[data-claude-side-chat-input]{flex:1 1 auto;min-height:24px;max-height:160px;padding:2px 0;border:0;outline:0;background:transparent;color:var(--cs-ink);font:inherit;resize:none;}
[data-claude-side-chat-send]{flex:none;width:28px;height:28px;border:0;border-radius:8px;background:var(--cs-accent,var(--cs-ink));color:var(--cs-card-bg);font:inherit;font-weight:600;cursor:pointer;&:disabled{opacity:0.4;cursor:default;}}
[data-claude-pane-picker='menu']{z-index:60;right:auto;width:auto;height:auto;display:block;padding:var(--cs-menu-padding,6px);border:0;border-radius:var(--cs-menu-radius,14px);background:var(--cs-menu-bg);box-shadow:var(--cs-overlay-edge,inset 0 0 0 1px var(--cs-menu-edge)),var(--cs-pop-shadow);[data-claude-picker-list]{gap:0;width:260px;}
[data-claude-picker-item]{height:var(--cs-menu-item-height);padding:var(--cs-menu-item-padding);border-radius:var(--cs-menu-item-radius);line-height:20px;}
[data-claude-picker-item]:is(:hover,:focus-visible):not([aria-disabled='true']){background:var(--cs-solid-hover);}}
[data-claude-pane-tool]{border-radius:var(--cs-bar-button-radius)!important;color:var(--cs-rail-ink,var(--cs-ink-2))!important;}
&:has([data-claude-ascii-host]) [data-claude-pane-tool='diff']:not([aria-pressed='true']){display:none!important;}
[data-titlebar-cluster] button:not([data-claude-side-tab],[data-claude-wide]),[data-claude-titlebar-tools] button{width:var(--cs-bar-button-size)!important;height:var(--cs-bar-button-size)!important;border-radius:var(--cs-bar-button-radius)!important;}
:is([data-titlebar-cluster],[data-claude-titlebar-tools]) button > i{width:var(--cs-bar-icon-size)!important;height:var(--cs-bar-icon-size)!important;font-size:var(--cs-bar-icon-size)!important;line-height:var(--cs-bar-icon-size)!important;}
[data-claude-pane-tool]:not([aria-pressed='true']):hover{background:var(--cs-quiet-hover)!important;}
[data-claude-pane-tool][aria-pressed='true']{background:var(--cs-pane-active)!important;color:var(--cs-pane-active-glyph)!important;}
[data-claude-pane-tool][aria-expanded='true']{background:var(--cs-profile-hover)!important;}
[data-claude-pane-tool='details'][aria-pressed='true']{background:var(--cs-profile-hover)!important;color:var(--cs-ink)!important;}
[data-titlebar-cluster] button:is(:has(.codicon-layout),:has(> .codicon-comment-discussion),:has(> .codicon-arrow-swap),[data-tour='right-pane-toggle']):not([data-claude-pane-tool]){display:none!important;}
[data-claude-account-menu][data-claude-overflow-menu]{min-width:128px;padding:var(--cs-menu-padding);border:0;box-shadow:inset 0 0 0 1px var(--cs-card-edge,var(--cs-menu-edge)),var(--cs-pop-shadow);font-size:14px;}
[data-claude-overflow-menu] > [data-claude-account-item]{min-height:var(--cs-menu-item-height);gap:8px;line-height:20px;white-space:nowrap;}}
html:not([data-claude-chat-look='true']) [data-claude-account-bar]{display:none!important;}
${$T} [data-claude-account-bar]{display:flex;flex-shrink:0;align-items:center;gap:4px;margin:6px 8px 8px;padding-right:calc(var(--cs-bar-button-size) + 8px);position:relative;}
${$T}[data-claude-sidebar-folded] :is([data-claude-backend-dock],[data-claude-update-dock],[data-zone-tabstrip='grp-sessions'] [role='tablist'],[data-tree-group='grp-sessions'] [role='tab'][data-vertical='true']),${$T} [data-claude-account-bar][data-claude-folded]{display:none!important;}
${$T}{[data-claude-account-bar]::before{content:'';position:absolute;top:-6px;left:-8px;right:-8px;height:.5px;background:var(--cs-edge-soft,var(--ui-stroke-quaternary));pointer-events:none;}
[data-claude-account-row]{display:inline-flex;box-sizing:border-box;flex:0 1 176px;width:176px;max-width:100%;height:32px;min-width:0;align-items:center;gap:6px;padding:0 12px 0 2px;border:0;border-radius:8px;background:transparent;color:var(--cs-ink);font:inherit;text-align:left;cursor:pointer;}
[data-claude-account-row]:is(:hover,[aria-expanded='true']){background:var(--cs-profile-hover);}
[data-claude-account-avatar]{display:grid;flex-shrink:0;place-items:center;width:20px;height:20px;margin:0 2px 0 6px;border-radius:50%;background:var(--cs-rail-active);overflow:hidden;font-size:9px;font-weight:500;}
[data-claude-account-avatar] > img{width:100%;height:100%;object-fit:cover;}
[data-claude-account-text]{flex:1;font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-account-org]{color:var(--cs-ink-3);font-size:14px;}
[data-claude-account-row] > .codicon{color:var(--cs-ink-3);font-size:12px;}
[data-claude-account-menu]{position:fixed;z-index:var(--z-modal-popover,140);box-sizing:border-box;min-width:300px;padding:var(--cs-menu-padding);border:1px solid var(--cs-menu-edge);border-radius:var(--cs-menu-radius);background:var(--cs-menu-bg);color:var(--cs-ink);box-shadow:0 8px 24px var(--cs-menu-shadow);font:inherit;}
[data-claude-account-menu]:not([data-claude-more-menu],[data-claude-overflow-menu]){width:272px;min-width:0;}
[data-claude-account-menu-head]{overflow:hidden;padding:6px 8px 4px;color:var(--cs-ink-3);font-size:0.92em;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-account-separator]{height:1px;margin:var(--cs-menu-separator-margin);background:var(--cs-menu-edge);}
[data-claude-account-item]{display:flex;width:100%;min-height:var(--cs-menu-item-height);align-items:center;gap:10px;padding:var(--cs-menu-item-padding);border:0;border-radius:var(--cs-menu-item-radius);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;}
[data-claude-account-item]:is(:hover,:focus-visible){background:var(--cs-menu-hover);outline:none;}
[data-claude-account-item] > .codicon:first-child{width:16px;color:var(--cs-ink-2);}
[data-claude-account-label]{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-account-tag],[data-claude-account-item] kbd{color:var(--cs-ink-3);font:inherit;font-size:0.85em;}
[data-claude-account-gateway][aria-checked='false'] > .codicon-check{visibility:hidden;}
[data-claude-account-gateway] > .codicon-check{color:var(--cs-menu-check);}
[data-tour='sessions-sidebar']{[class~='group/section-label'] > span,[class~='group/workspace'] span[class~='uppercase']{font-weight:400!important;letter-spacing:0!important;text-transform:none!important;color:var(--cs-ink-3)!important;}
[class~='group/section-label']:is(:hover,:focus-visible) > span{color:var(--cs-rail-ink,var(--cs-ink-2))!important;}
[data-sidebar='menu-button']:hover:not([class~='bg-(--ui-control-active-background)'],[data-claude-current]){background:var(--cs-rail-hover,var(--ui-row-hover-background))!important;}
[data-sidebar='menu-button'][class~='bg-(--ui-control-active-background)']{background:var(--cs-rail-active,var(--ui-row-active-background))!important;color:var(--cs-ink)!important;}
[class~='row-hover']{min-height:32px!important;margin-bottom:1px;}
[data-index]{display:flow-root;padding-bottom:1px;}
[class~='row-hover'] [data-slot='row-button'] [data-slot='tooltip-trigger']{font-size:14px!important;line-height:21px!important;font-weight:400!important;color:var(--cs-rail-ink,var(--cs-ink))!important;}
[class~='row-hover']:is([data-active='true'],[aria-current='true'],[class*='ui-row-active-background']) [data-slot='row-button'] [data-slot='tooltip-trigger']{color:var(--cs-ink)!important;}
[class~='row-hover'] [data-slot='row-button'] .hover-marquee{text-overflow:clip!important;-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 12px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 12px),transparent);}
[class~='row-hover']:is(:hover,:focus-within) [data-slot='row-button'] .hover-marquee{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 36px),transparent calc(100% - 12px));mask-image:linear-gradient(to right,#000 calc(100% - 36px),transparent calc(100% - 12px));}
[class~='row-hover'] [data-slot='row-button'] .hover-marquee > .hover-marquee-inner{animation:none!important;transform:none!important;}
[data-claude-scrolled]{-webkit-mask-image:linear-gradient(transparent 0,#000 12px);mask-image:linear-gradient(transparent 0,#000 12px);}
[class~='row-hover'] [data-reorder-handle]{position:absolute!important;left:-1px;width:9px!important;margin:0!important;}
[class~='row-hover'][data-claude-has~="reorder-live"] [data-reorder-handle]{left:auto;right:8px;display:grid!important;place-items:center;transition:opacity .1s;}
[class~='row-hover'][data-claude-has~="reorder-live"]:hover [data-reorder-handle],[class~='row-hover'][data-claude-has~="reorder-live"]:focus-within [data-reorder-handle]{opacity:0;}
[class~='row-hover'][data-claude-has~="reorder-live"] [data-slot='row-button'] [data-slot='tooltip-trigger']{padding-right:16px!important;}}
[data-slot='pane-tab'] span[class~='uppercase']{letter-spacing:0!important;text-transform:none!important;}
[data-slot='composer-root']{[data-slot='composer-surface'],[data-slot='composer-surface'] > [aria-hidden]{min-height:0!important;border-color:transparent!important;background:transparent!important;box-shadow:none!important;overflow:visible!important;}
[data-slot='composer-fade']{--cs-composer-trailing: 8px;padding:0!important;overflow:visible!important;}
[data-slot='composer-fade'][data-claude-has~="trailing-button"]{--cs-composer-trailing: 40px;}
[data-slot='composer-fade'][data-claude-has~="queue"]{--cs-composer-trailing: 72px;}
[data-slot='composer-fade'] > div:last-child{position:relative!important;row-gap:0!important;}
[data-slot='composer-fade'] > div:last-child > div[class*='[grid-area:controls]']{grid-area:1 / 3 / 2 / 4!important;align-self:end!important;min-width:max-content!important;margin:0 var(--cs-composer-trailing) 10px 0;z-index:2;}
[data-slot='composer-fade'] > div:last-child > div[data-claude-has~="slot-composer-rich-input"]{position:relative;box-sizing:border-box;min-height:80px;padding:10.5px 12px 46.5px 12px!important;border:1px solid var(--cs-composer-edge)!important;border-radius:14px!important;background:var(--cs-composer-bg)!important;box-shadow:inset 0 0 0 0.8px var(--cs-composer-well),0 4px 20px color-mix(in srgb,black 3.5%,transparent)!important;transition:background-color 200ms,border-color 200ms,box-shadow 200ms;}
[data-slot='composer-fade'] > div:last-child > div[data-claude-has~="slot-composer-rich-input"]:hover:not(:focus-within):not(:has(button:hover,a:hover,[role='button']:hover,label:hover)){border-color:color-mix(in srgb,var(--cs-ink) 20%,var(--cs-composer-bg))!important;}
[data-slot='composer-fade'] > div:last-child > div[data-claude-has~="slot-composer-rich-input"]:focus-within{border-color:color-mix(in srgb,var(--cs-ink) 20%,var(--cs-composer-bg))!important;box-shadow:0 4px 20px color-mix(in srgb,black 7.5%,transparent)!important;}}}
@media (prefers-reduced-motion:reduce){${$T} [data-slot='composer-root'] [data-slot='composer-fade'] > div:last-child > div[data-claude-has~="slot-composer-rich-input"]{transition:none;}}
${$T}{[data-slot='composer-root']{[data-slot='composer-fade'][data-claude-attached] > [data-slot='composer-attachments']{position:absolute!important;top:12px;left:12px;right:12px;z-index:3;margin:0!important;padding:0!important;}
[data-slot='composer-fade'][data-claude-attached] > div:last-child > div[data-claude-has~="slot-composer-rich-input"]{padding-top:calc(29.3px + var(--cs-attachment-height,120px))!important;}
[data-slot='composer-fade'] > div:last-child button[type='submit']::before{mask-image:${RETURN_MASK}!important;}
[data-slot='composer-rich-input']{min-height:calc(21px * var(--chat-text-scale,1))!important;padding-top:0!important;font-size:calc(15px * var(--chat-text-scale,1))!important;line-height:calc(21px * var(--chat-text-scale,1))!important;}
[data-slot='composer-rich-input']:is(${HERMES_RESTING_PLACEHOLDERS}):is(:empty,[data-empty])::before{content:var(--cs-text-composer-commands,'Type / for commands')!important;}}
[data-claude-ascii-host] [data-slot='composer-root'] [data-slot='composer-rich-input']:is(${HERMES_RESTING_PLACEHOLDERS}):is(:empty,[data-empty])::before{content:var(--cs-text-composer-task,'Describe a task or ask a question')!important;}
[data-slot='composer-root']{[data-slot='composer-fade'] > div:last-child button[type='submit']{position:absolute!important;top:calc(var(--cs-composer-height,80px) - 36px)!important;right:8px!important;bottom:auto!important;z-index:2;border:0!important;border-radius:8px!important;background:transparent!important;box-shadow:none!important;color:color-mix(in srgb,var(--cs-ink) 84%,var(--cs-composer-bg))!important;}
[data-slot='composer-fade'] > div:last-child :is(button[type='submit'],button:has(> .tabler-icon-layers-intersect-2)):is(:hover,:focus-visible):not(:disabled){background:var(--cs-quiet-hover)!important;}
[data-slot='composer-fade'] > div:last-child button[type='submit']:has(> span){top:calc(var(--cs-composer-height,80px) - 36px)!important;width:28px!important;min-width:28px!important;height:28px!important;transition:background-color 120ms;}
[data-slot='composer-fade'] > div:last-child button:has(> .tabler-icon-layers-intersect-2){position:absolute!important;top:calc(var(--cs-composer-height,80px) - 36px)!important;right:40px!important;bottom:auto!important;z-index:2;width:28px!important;height:28px!important;border-radius:8px!important;color:color-mix(in srgb,var(--cs-ink) 84%,var(--cs-composer-bg))!important;transition:opacity 120ms ease-out,background-color 120ms;}}}
@starting-style{${$T} [data-slot='composer-root'] [data-slot='composer-fade'] > div:last-child button:has(> .tabler-icon-layers-intersect-2){opacity:0;}}
${$T}{[data-slot='composer-root']{[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"]{position:absolute!important;top:calc(var(--cs-composer-height,80px) - 36px)!important;left:72px!important;right:auto!important;z-index:2;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] > * > button,[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] > button{width:28px!important;height:28px!important;border:0!important;background:transparent!important;box-shadow:none!important;color:color-mix(in srgb,var(--cs-ink) 84%,var(--cs-composer-bg))!important;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] > * > button:focus-visible,[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] > button:focus-visible,[data-slot='composer-fade'] > div:last-child :is(button[type='submit'],button:has(> .tabler-icon-layers-intersect-2)):focus-visible{box-shadow:inset 0 0 0 1px var(--cs-canvas,Canvas),0 0 0 1px var(--cs-accent,var(--dt-ring,currentColor)),0 0 6px 1px var(--cs-focus-glow,transparent)!important;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"]{border-radius:8px;transition:background-color 120ms;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"]:is(:hover,:focus-within){background:var(--cs-quiet-hover);}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] button{background:transparent!important;}
[data-slot='composer-fade'] > div:last-child button:is([aria-label='Voice dictation'],[aria-label='Stop dictation'],[aria-label='Start voice conversation'],[aria-label='Voice chat engine']){border-radius:8px!important;transition:background-color 120ms;}
[data-slot='composer-fade'] > div:last-child button:is([aria-label='Voice dictation']):is(:hover,:focus-visible,[aria-expanded='true']):not(:disabled){background:var(--cs-quiet-hover)!important;}
span[data-claude-has~="child-start-voice"] button[aria-label='Start voice conversation']{pointer-events:auto!important;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] button[aria-label='Voice chat engine']{width:0!important;min-width:0!important;padding:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] > * > button[aria-label='Start voice conversation'],[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] > button[aria-label='Start voice conversation']{width:28px!important;border-radius:8px!important;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"] svg:not([class*='size-']){width:20px;height:20px;}
[data-slot='composer-fade'] > div:last-child [data-slot='fan-menu-anchor'] > i.codicon-chevron-up{display:none!important;}}}
${$H} [data-claude-tip-replaced]{visibility:hidden!important;}
[data-claude-voice-tip]{display:none;}
${$T} [data-claude-voice-tip]:not([hidden]){position:fixed;z-index:2147483000;display:flex;flex-direction:column;max-width:240px;padding:6px 8px;border:0;border-radius:6px;background:var(--cs-tip-fill,var(--cs-raised,var(--ui-editor-surface-background)));box-shadow:0 0 0 1px var(--cs-tip-ring,color-mix(in srgb,var(--cs-ink) 10%,transparent)),0 4px 14px color-mix(in srgb,black 24%,transparent);pointer-events:none;transition:opacity 120ms cubic-bezier(.32,.72,0,1),scale 120ms cubic-bezier(.32,.72,0,1);}
@starting-style{${$T} [data-claude-voice-tip]:not([hidden]){opacity:0;scale:.98;}}
@media (prefers-reduced-motion:reduce){${$T} [data-claude-voice-tip]:not([hidden]){transition:none;}}
${$T}{[data-claude-voice-tip]{> strong{color:var(--cs-tip-ink,var(--cs-ink,var(--ui-text-primary)));font-size:13px;font-weight:400;line-height:18px;}
> span{color:var(--cs-tip-ink-2,var(--cs-ink-2,var(--ui-text-secondary)));font-size:13px;line-height:18px;}}}
${$H} #root{overflow:clip!important;}
html[data-claude-browser-suppressed] [data-claude-has~="child-tree-group-aside-preview-browser"],html[data-claude-browser-suppressed] aside[data-preview-browser]{display:none!important;}
${$T}{[data-claude-plugin-rail],[data-claude-plugin-off]{display:none!important;}
[data-zone-tabstrip][data-claude-plugin-zone]{[role='tab'][data-slot='pane-tab']{min-width:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;}
[role='tab'][data-slot='pane-tab']::before,[role='tab'][data-slot='pane-tab']::after{display:none!important;}
[role='tab'][data-slot='pane-tab'] .pane-tab-content,[role='tab'][data-slot='pane-tab'] .pane-tab-content > span{padding:0!important;}}
[data-zone-tabstrip][data-claude-plugin-zone][data-claude-plugin-zone][data-claude-plugin-zone][data-claude-plugin-zone] [role='tab'][data-slot='pane-tab'] span.truncate{font-size:14px!important;font-weight:400!important;letter-spacing:normal!important;text-transform:none!important;color:var(--cs-ink)!important;}
[data-zone-tabstrip][data-claude-plugin-zone] [role='tab'][data-slot='pane-tab'] > span[data-claude-has~="tab-close"],[data-zone-tabstrip][data-claude-plugin-zone] button[aria-label='Minimize']{display:none!important;}
[data-panel-header][data-claude-plugin-head][data-claude-plugin-head][data-claude-plugin-head][data-claude-plugin-head]{height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;background:transparent!important;box-shadow:none!important;}
[data-zone-tabstrip][data-claude-plugin-zone]{height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;box-sizing:border-box!important;padding:var(--cs-bar-padding-top) 8px var(--cs-bar-padding-bottom) 14px!important;background:transparent!important;}
[data-claude-terminal-header='plugin-actions']{display:flex;flex-shrink:0;align-items:center;gap:var(--cs-bar-gap);margin-left:auto;}
[data-tree-group='grp-main'] > [data-panel-header] [data-window-drag-handle]{pointer-events:none!important;}}
[data-claude-header-tip]{display:none;}
${$T}{[data-claude-header-tip]:not([hidden]){position:fixed;z-index:2147483000;display:flex;align-items:center;gap:4px;box-sizing:border-box;min-height:24px;max-width:240px;padding:3px 8px;border:0;border-radius:6px;background:var(--cs-tip-fill,var(--cs-menu-bg,var(--cs-raised,var(--ui-editor-surface-background))));box-shadow:inset 0 0 0 1px var(--cs-tip-ring,var(--cs-menu-edge,var(--cs-edge,var(--ui-stroke-tertiary)))),0 1px 2px rgb(11 11 11 / 6%),0 2px 8px rgb(0 0 0 / 24%);color:var(--cs-tip-ink,var(--cs-ink,var(--ui-text-primary)));font-size:13px;font-weight:400;line-height:18px;white-space:nowrap;pointer-events:none;transform-origin:top center;}
@media (prefers-reduced-motion:no-preference){[data-claude-header-tip]:not([hidden]){animation:claude-tip-in 120ms cubic-bezier(.32,.72,0,1);}}
[data-claude-header-tip][data-claude-tip-wrap]:not([hidden]){white-space:normal;overflow-wrap:anywhere;}
[data-claude-header-tip]{> kbd{min-width:16px;padding:0 4px;border-radius:4px;background:color-mix(in srgb,var(--cs-tip-ink,var(--cs-ink,var(--ui-text-primary))) 9%,transparent);color:var(--cs-tip-ink-2,var(--cs-ink-2,var(--ui-text-secondary)));font:inherit;font-size:11px;text-align:center;}
> span{margin-left:4px;color:var(--cs-tip-ink-2,var(--cs-ink-2,var(--ui-text-secondary)));}}}
${$H}:is([data-claude-no-workspace],[data-claude-review-off]) [data-tree-split] > div:has(> [data-tree-group='grp-review']:not([data-pane-host])){display:none!important;}
${$T}{[data-claude-pane-tool][data-claude-unavailable]{opacity:0.45;}
[data-claude-header-tip] > kbd:first-of-type{margin-left:4px;}
[data-slot='tooltip-content'].tooltip-bubble{display:inline-flex;box-sizing:border-box;min-height:24px;max-width:min(240px,calc(100vw - 1.5rem));align-items:center;gap:8px;padding:3px 8px;border:0;border-radius:6px;background:var(--cs-tip-fill,var(--cs-raised,var(--ui-editor-surface-background)));box-shadow:inset 0 0 0 1px var(--cs-tip-ring,var(--cs-edge,var(--ui-stroke-tertiary))),0 1px 2px rgb(11 11 11 / 6%),0 2px 8px rgb(0 0 0 / 24%);color:var(--cs-tip-ink,var(--cs-ink,var(--ui-text-primary)));font-size:13px;font-weight:400;line-height:18px;}
[data-slot='tooltip-content'].tooltip-bubble[data-side='top']{translate:0 1px;}
[data-slot='tooltip-content'].tooltip-bubble[data-side='bottom']{translate:0 -1px;}
[data-slot='tooltip-content'].tooltip-bubble[data-side='left']{translate:1px 0;}
[data-slot='tooltip-content'].tooltip-bubble[data-side='right']{translate:-1px 0;}
[data-slot='tooltip-content'].tooltip-bubble [data-slot='tooltip-arrow']{display:none!important;}}
@media (prefers-reduced-motion:no-preference){${$T}{[data-slot='tooltip-content'].tooltip-bubble[data-state$='open']{animation:claude-tip-in 120ms cubic-bezier(.32,.72,0,1) both;}
[data-slot='tooltip-content'].tooltip-bubble[data-state='delayed-open']{animation-delay:100ms;}
[data-slot='tooltip-content'].tooltip-bubble[data-state='closed']{animation:claude-tip-out 120ms cubic-bezier(.32,.72,0,1) both;}}}
@keyframes claude-tip-in{from{opacity:0;scale:.98;}}
@keyframes claude-tip-out{to{opacity:0;scale:.98;}}
${$T}{[role='region'].bottom-4:has(> [data-slot='card-stack']){right:16px;bottom:max(96px,var(--cs-composer-clearance,96px));width:min(360px,calc(100% - 32px));}
[role='region']{[data-slot='card-stack'] > [data-slot='card-stack-edge'],[data-slot='card-stack-surface']{border:0!important;border-radius:10px!important;background:var(--cs-menu-bg)!important;box-shadow:var(--cs-overlay-edge,inset 0 0 0 1px var(--cs-menu-edge)),0 2px 4px rgb(11 11 11 / 7%),0 6px 16px var(--cs-overlay-shadow,rgb(0 0 0 / 24%))!important;backdrop-filter:none!important;}
[data-slot='card-stack-surface'] [data-slot='alert']{gap:4px 8px;padding:8px 12px;font-size:13px;line-height:19px;}
[data-slot='card-stack-surface'] [data-slot='alert'] :is([data-slot='alert-description'],[data-slot='alert-description'] p){line-height:19px;}
[data-slot='card-stack-surface'] [data-slot='alert-title']{letter-spacing:normal;}}
:is([data-slot='dropdown-menu-content'],[data-slot='context-menu-content'],[data-slot='dropdown-menu-sub-content'],[data-slot='context-menu-sub-content']):not([data-claude-model-menu],[data-claude-effort-menu],[data-claude-context-menu],[data-claude-title-menu],[data-claude-files-menu],[data-claude-account-menu]){max-width:320px;padding:var(--cs-menu-padding)!important;}
[data-slot='select-content'] > [data-radix-select-viewport]{padding:var(--cs-menu-padding)!important;}
[data-slot='popover-content']:not([class*='dt-primary-solid']){--popover-surface: var(--cs-menu-bg) !important;}
:is([data-slot='dropdown-menu-content'],[data-slot='context-menu-content'],[data-slot='dropdown-menu-sub-content'],[data-slot='context-menu-sub-content'],[data-slot='select-content'],[data-slot='popover-content']:not([class*='dt-primary-solid'])):not([data-claude-model-menu],[data-claude-effort-menu],[data-claude-context-menu],[data-claude-title-menu],[data-claude-files-menu],[data-claude-account-menu]){border:0!important;border-radius:var(--cs-menu-radius)!important;background:var(--cs-menu-bg)!important;box-shadow:var(--cs-overlay-edge,inset 0 0 0 1px var(--cs-menu-edge)),var(--cs-pop-shadow,0 8px 24px rgb(0 0 0 / 32%),0 2px 6px rgb(0 0 0 / 20%))!important;backdrop-filter:none!important;animation:none!important;}
:is([data-slot='dropdown-menu-content'],[data-slot='context-menu-content'],[data-slot='dropdown-menu-sub-content'],[data-slot='context-menu-sub-content'],[data-slot='select-content']):not([data-claude-model-menu],[data-claude-effort-menu],[data-claude-context-menu],[data-claude-title-menu],[data-claude-files-menu],[data-claude-account-menu]){:is([data-slot$='menu-item'],[data-slot$='menu-checkbox-item'],[data-slot$='menu-radio-item'],[data-slot$='menu-sub-trigger'],[data-slot='select-item']){min-height:var(--cs-menu-item-height);gap:8px!important;padding:var(--cs-menu-item-padding)!important;border-radius:var(--cs-menu-item-radius)!important;font-size:14px!important;line-height:20px!important;}
[data-slot='select-item']{padding-right:28px!important;}
:is([data-slot$='menu-label'],[data-slot='select-label']){padding:var(--cs-menu-label-padding)!important;font-size:12px!important;line-height:15px!important;}
:is([data-slot$='menu-separator'],[data-slot='select-separator']){margin:var(--cs-menu-separator-margin)!important;background:var(--cs-menu-separator,var(--ui-stroke-secondary))!important;}
:is([data-slot$='menu-item'],[data-slot$='menu-checkbox-item'],[data-slot$='menu-radio-item'],[data-slot$='menu-sub-trigger'],[data-slot='select-item']):is([data-highlighted],[data-state='open']):not([data-variant='destructive']){background:var(--cs-menu-highlight)!important;}
:is([data-slot$='menu-checkbox-item'],[data-slot$='menu-radio-item'],[data-slot='select-item']) .codicon-check{color:var(--cs-menu-check)!important;}}
[data-slot$='menu-item'][data-disabled]{opacity:.4!important;}
[data-slot$='menu-item'][data-variant='destructive'][data-highlighted]{background:var(--cs-danger,var(--dt-destructive))!important;color:#FFFFFF!important;}
[data-slot$='menu-item'][data-variant='destructive'][data-highlighted] svg{color:inherit!important;}
[data-slot='dialog-content']{border:0!important;border-radius:10px!important;background:var(--cs-menu-bg)!important;box-shadow:var(--cs-overlay-edge,inset 0 0 0 1px var(--cs-menu-edge)),0 4px 8px rgb(11 11 11 / 8%),0 12px 28px -2px var(--cs-overlay-shadow,rgb(0 0 0 / 24%))!important;}
[data-slot='dialog-content'].max-w-sm{max-width:400px!important;}
[data-slot='dialog-content'].max-w-lg{max-width:520px!important;}
[data-slot='dialog-content'] > .overflow-y-auto.p-4{padding:20px!important;}
[data-slot='dialog-title']{font-size:14px!important;font-weight:500!important;line-height:18px!important;letter-spacing:normal!important;}
[data-slot='dialog-description']{color:var(--cs-ink-2,var(--ui-text-secondary))!important;font-size:13px!important;line-height:19px!important;}
[data-slot='dialog-overlay']{background:var(--cs-backdrop,rgb(0 0 0 / 50%))!important;backdrop-filter:none!important;}}
@media (prefers-reduced-motion:no-preference){${$T}{[data-slot='dialog-content'][data-state='open']{animation:claude-pop-in 200ms cubic-bezier(.165,.84,.44,1) both!important;}
[data-slot='dialog-content'][data-state='closed']{animation:claude-pop-out 200ms cubic-bezier(.165,.84,.44,1) both!important;}
[data-slot='dialog-overlay'][data-state='open']{animation:claude-fade-in 200ms cubic-bezier(.165,.84,.44,1) both!important;}
[data-slot='dialog-overlay'][data-state='closed']{animation:claude-fade-out 200ms cubic-bezier(.165,.84,.44,1) both!important;}}}
@keyframes claude-pop-in{from{opacity:0;scale:.98;}}
@keyframes claude-pop-out{to{opacity:0;scale:.98;}}
@keyframes claude-fade-in{from{opacity:0;}}
@keyframes claude-fade-out{to{opacity:0;}}
@property --cs-fade-top{syntax:'<length>';inherits:false;initial-value:0px;}
@property --cs-fade-bottom{syntax:'<length>';inherits:false;initial-value:0px;}
@supports (animation-timeline:scroll()){${$T} [data-slot='dialog-content'] > .overflow-y-auto{mask-image:linear-gradient(to bottom,transparent 0,#000 var(--cs-fade-top),#000 calc(100% - var(--cs-fade-bottom)),transparent 100%);animation:claude-fade-top-edge linear both,claude-fade-bottom-edge linear both;animation-timeline:scroll(self block),scroll(self block);animation-range:0px 28px,calc(100% - 28px) 100%;}}
@keyframes claude-fade-top-edge{from{--cs-fade-top: 0px;}
to{--cs-fade-top: 28px;}}
@keyframes claude-fade-bottom-edge{from{--cs-fade-bottom: 28px;}
to{--cs-fade-bottom: 0px;}}
${$T}{:is(button,[role='button'],[role='tab'],a[href],select,[role='switch'],[role='checkbox'],[role='radio']):focus-visible:not([role^='menuitem'],[role='option'],[cmdk-item]){outline:none;box-shadow:inset 0 0 0 1px var(--cs-canvas,Canvas),0 0 0 1px var(--cs-accent,var(--dt-ring,currentColor)),0 0 6px 1px var(--cs-focus-glow,transparent)!important;}
[role='region'] > div.pointer-events-auto.min-h-8:not([data-slot]){border:1px solid var(--cs-edge,var(--ui-stroke-tertiary));border-radius:8px;background:var(--cs-raised,var(--ui-editor-surface-background));box-shadow:0 4px 14px color-mix(in srgb,black 24%,transparent);}
[data-slot='composer-root']{[data-slot='composer-fade'] > div:last-child [data-slot='fan-menu-anchor'][data-claude-has~="dictation-anchor"]{position:absolute!important;top:calc(var(--cs-composer-height,80px) - 36px);right:auto;bottom:auto;left:40px;z-index:2;}
[data-slot='composer-fade'] > div:last-child > div[data-claude-has~="child-add-context"]{position:absolute!important;grid-area:auto!important;top:calc(var(--cs-composer-height,80px) - 36px);left:8px;z-index:2;translate:none!important;transform:none!important;}}
[data-slot='statusbar']{button[data-claude-docked]{position:fixed!important;z-index:5;top:var(--cs-dock-top)!important;left:var(--cs-dock-left)!important;height:24px!important;padding:0 6px!important;border-radius:8px!important;transform:translateY(-50%);background:transparent;color:var(--cs-rail-ink,var(--cs-ink-2))!important;font-size:13px!important;line-height:20px!important;}
button[data-claude-docked]:hover,button[data-claude-docked][aria-expanded='true']{background:var(--cs-quiet-hover)!important;color:var(--cs-ink)!important;}
button[data-claude-docked] > svg{display:none!important;}
button[data-claude-docked] > span{font-size:13px!important;}}
[data-slot='composer-root']{[data-slot='composer-fade'] > div:last-child > div:not([data-claude-has~="slot-composer-rich-input"]) button:not([aria-label='Voice dictation'],[aria-label='Stop dictation'],[aria-label='Transcribing dictation'],[aria-label='Start voice conversation'],[aria-label='Voice chat engine'],:has(> .codicon-add)){height:24px!important;min-height:24px!important;}
[data-slot='composer-fade'] > div:last-child > div:not([data-claude-has~="slot-composer-rich-input"]) button:is([data-tour='model-pill'],[data-testid='reasoning-pill']) span{font-size:13px!important;line-height:20px!important;}
[data-slot='composer-fade'] > div:last-child > div:not([data-claude-has~="slot-composer-rich-input"]) button[data-tour='model-pill']{color:var(--cs-rail-ink,var(--cs-ink-2))!important;}
[data-slot='composer-fade'] > div:last-child > div:not([data-claude-has~="slot-composer-rich-input"]) button[data-testid='reasoning-pill']{color:var(--cs-ink-3)!important;}
[data-slot='composer-surface'] button:has(> .codicon-add)::before{width:12px!important;}
[data-slot='composer-fade'] > div:last-child > div[data-claude-has~="child-add-context"] > button{width:28px!important;height:28px!important;min-height:28px!important;}
[data-slot='composer-surface'] button:has(> .codicon-add){border-radius:8px!important;color:color-mix(in srgb,var(--cs-ink) 84%,var(--cs-composer-bg))!important;}
[data-slot='composer-surface'] button:has(> .codicon-add)::after{height:12px!important;}}}
${$H}[data-hermes-theme='claude-chat']{--cs-card-bg: #FFFFFF;--cs-card-edge: #E5E3DA;--cs-file-tab: #F0EEE6;--cs-file-divider: #E5E3DA;--cs-filter-bg: #FAF9F5;--cs-filter-edge: #E5E3DA;--cs-card-gap: 0px;--cs-card-radius: 0px;--cs-card-top: calc(var(--cs-bar-height) - 1px);}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--cs-card-bg: #1A1B26;--cs-card-edge: #2B2B2B;--cs-file-tab: #3C3D46;--cs-file-divider: #31323C;--cs-filter-bg: #262731;--cs-filter-edge: #3C3D46;--ui-terminal-surface-background: var(--cs-card-bg);}
${$T}{[data-tree-split]{> div > [data-tree-group]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"]){margin:var(--cs-card-gap)!important;border:1px solid var(--cs-card-edge)!important;border-width:1px 0 0 1px!important;border-radius:var(--cs-card-radius)!important;background:var(--cs-card-bg)!important;--ui-editor-surface-background: var(--cs-card-bg);--ui-sidebar-surface-background: var(--cs-card-bg);--ui-terminal-surface-background: var(--cs-card-bg);-webkit-app-region:no-drag;}
> div > [data-tree-group]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"])[data-window-top]{margin-top:var(--cs-card-top)!important;--panel-titlebar-left: 0px !important;--panel-titlebar-right: 0px !important;}
> div > [data-tree-group]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"])[data-window-top] > [data-panel-header]{height:auto!important;}
> div > [data-tree-group]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"])[data-window-top] > [data-panel-header] > :is([data-zone-tabstrip],[data-panel-page-header]){position:relative!important;inset:auto!important;}
> div > [data-tree-group]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"])[data-window-top] > [data-panel-header]:not(:has([data-zone-tabstrip],[data-panel-page-header])){display:none!important;}
> div:not(:has(> [data-tree-group='grp-sessions'],> [data-tree-group='grp-main'],> [data-tree-split] > div > :is([data-tree-group='grp-sessions'],[data-tree-group='grp-main']))){background:var(--cs-card-bg)!important;}
> div:has(> [data-tree-group][data-window-top]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"]))::before{content:'';position:fixed;top:0;right:max(0px,calc(100vw - var(--cs-titlebar-tools-start,var(--cs-right-controls-start,100vw))));height:var(--cs-card-top);pointer-events:none;-webkit-app-region:drag;}
> div > [role='separator']{-webkit-app-region:no-drag;}}}
${$T} [data-tree-split] > div[style*='display: none'] + div:has(> [data-tree-group='grp-terminal']),${$T}[data-claude-files-hidden='true'] [data-tree-split] > div[data-claude-has~="child-tree-split-div-tree-group-grp-files"]:not([data-claude-has~="child-tree-split-div-not-style-display-none-tree-gro"]) + div:has(> [data-tree-group='grp-terminal']){flex:1 1 0%!important;max-height:none!important;}
${$T}[data-claude-files-hidden='true'] [data-tree-split] > div[data-claude-has~="child-tree-split-div-tree-group-grp-files"]:not([data-claude-has~="child-tree-split-div-not-style-display-none-tree-gro"]) + div > [data-tree-group='grp-terminal']{margin-top:var(--cs-card-top)!important;}
${$T} [data-tree-split] > div[style*='flex: 0 0 auto']:has(> [data-tree-group='grp-terminal']){display:none!important;}
${$T}[data-claude-files-hidden='true'] [data-tree-split] > div[data-claude-has~="terminal-minimized-column"]:not([data-claude-has~="nested-visible-pane"]),${$T} [data-tree-split] > div[data-claude-has~="terminal-minimized-column"][data-claude-has~="nested-hidden-split"]{display:none!important;}
${$T} [data-tree-split] > div:has(> :is([data-tree-group='grp-review'],[data-tree-group='grp-files'])){flex-grow:1!important;max-width:none!important;}
${$T}:not([data-claude-expanded]) [data-claude-side-column]{flex:0 1 var(--cs-side-width,320px)!important;min-width:min(320px,25vw)!important;max-width:none!important;}
${$T}:not([data-claude-expanded]) [data-claude-preview-column]{flex:0 1 var(--cs-preview-width,320px)!important;min-width:min(320px,25vw)!important;max-width:none!important;}
${$T}:not([data-claude-expanded]) [data-tree-split][data-claude-has~="child-claude-preview-column-claude-side-column"] > div:has(> [data-tree-group='grp-main']){flex:1 1 0%!important;}
${$T}[data-claude-rail-both] [data-tree-split] > div:has(> [data-tree-group='grp-review']:not([data-pane-host])){flex:0 0 var(--cs-rail-split,50%)!important;min-width:0!important;}
${$T}[data-claude-rail-both] [data-tree-split] > div:has(> [data-tree-group='grp-files']:not([data-pane-host])){flex:1 1 0%!important;min-width:0!important;}
${$T}[data-claude-rail-open][data-claude-terminal-open]:not([data-claude-expanded]) [data-tree-split] > div:has(> [data-tree-group='grp-terminal']:not([data-pane-host])){flex:0 0 var(--cs-terminal-height,40%)!important;max-height:none!important;}
${$T}[data-claude-rail-open][data-claude-terminal-open]:not([data-claude-expanded]) [data-tree-split] > div:has(> [data-tree-split] > div > [data-tree-group='grp-review'],> [data-tree-split] > div > [data-tree-group='grp-files']){flex:1 1 0%!important;}
${$T}{[data-tree-split]{> div[data-claude-zone-sized]{flex:0 1 var(--cs-zone-width)!important;max-width:none!important;}
> div[data-claude-drag-held]{display:none!important;}}}
${$H}[data-claude-side-resizing]{user-select:none!important;}
${$H}[data-claude-side-resizing='x'],${$T} [data-claude-grip='x']{cursor:col-resize!important;}
${$H}[data-claude-side-resizing='y'],${$T} [data-claude-grip='y']{cursor:row-resize!important;}
${$T}{[data-claude-grip]::before{content:'';position:absolute;top:50%;left:50%;width:3px;height:48px;border-radius:9999px;background:var(--cs-ink-3,currentColor);opacity:0;transform:translate(calc(-50% - 3px),-50%);transition:opacity 200ms cubic-bezier(.165,.84,.44,1) 200ms;pointer-events:none;}
[data-claude-grip='y']::before{width:48px;height:3px;transform:translate(-50%,calc(-50% - 3px));}}
${$T}[data-claude-side-resizing] [data-claude-sash]::before{background:var(--cs-ink-2,currentColor);transition-duration:120ms;transition-delay:0s;}
${$T} [data-claude-grip]:not([data-claude-has~="next-tree-group-grp-sessions"]) > span:last-child,${$T} [data-claude-sash] > span{opacity:0!important;}
${$T} [data-claude-grip]:hover::before,${$T}[data-claude-side-resizing] [data-claude-sash]::before{opacity:1;}
${$T} [data-claude-sash='sidebar']{width:12px!important;}
${$T}[data-claude-files-hidden='true'] [data-tree-split] > div[data-claude-has~="child-tree-split-div-tree-group-grp-files"]:not([data-claude-has~="child-tree-split-div-not-style-display-none-tree-gro"]) + div[data-claude-has~="child-tree-group-grp-terminal"] > [role='separator']{display:none!important;}
${$T}{[data-persistent-terminal]{clip-path:inset(0 1px 1px 1px round 0 0 calc(var(--cs-card-radius,10px) - 1px) calc(var(--cs-card-radius,10px) - 1px));}
[class*='group/rail'] li > span[class~='absolute'][class~='right-0']{display:none!important;}
[class*='group/rail']{border-left-color:var(--cs-card-edge,var(--ui-stroke-secondary))!important;}
[data-zone-tabstrip][data-claude-has~="tree-tab-terminal-role-tab"][data-claude-has~="tree-tab-terminal-role-tab"]{align-items:center!important;height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;box-sizing:border-box!important;padding:var(--cs-bar-padding-top) 8px var(--cs-bar-padding-bottom) 14px!important;background:transparent!important;}
[data-zone-tabstrip][data-claude-has~="tree-tab-terminal-role-tab"] > [role='tablist']{flex:0 1 auto!important;align-items:center!important;}
[data-tree-group]{[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab']{height:auto!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;}
[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab']::before,[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab']::after{display:none!important;}
[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab'] .pane-tab-content,[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab'] .pane-tab-content > span{padding:0!important;}
[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab']{min-width:0!important;}
[data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab'] span.truncate{font-size:14px!important;font-weight:400!important;letter-spacing:normal!important;text-transform:none!important;color:var(--cs-ink)!important;}}
[data-tree-group] [data-zone-tabstrip] [data-tree-tab='terminal'][role='tab'][data-slot='pane-tab'] > span[data-claude-has~="tab-close"],[data-zone-tabstrip][data-claude-has~="tree-tab-terminal-role-tab"] > button[aria-label='Hide']{display:none!important;}
[data-claude-terminal-header='actions']{display:flex;align-items:center;gap:4px;margin-left:auto;}
[data-claude-terminal-action]{display:grid;place-items:center;width:var(--cs-bar-button-size);height:var(--cs-bar-button-size);padding:0;border:0;border-radius:var(--cs-bar-button-radius);background:transparent;color:var(--cs-ink-2,currentColor);cursor:pointer;transition:background-color 60ms cubic-bezier(.165,.84,.44,1);-webkit-app-region:no-drag;}
[data-claude-terminal-header='add']{margin-left:4px;}
[data-claude-terminal-action]:hover,[data-claude-terminal-action][aria-pressed='true']{background:var(--cs-quiet-fill-hover);color:var(--cs-ink,currentColor);}
[data-claude-terminal-action] > svg{width:var(--cs-bar-icon-size);height:var(--cs-bar-icon-size);}
[class*='group/rail'][data-claude-has~="child-terminals-list"]{display:none!important;}
[data-zone-tabstrip][data-claude-terminal-tabs='true'] > [role='tablist']:not([data-claude-terminal-header]){display:none!important;}
[data-claude-terminal-header='tabs']{display:flex;flex:0 1 auto;align-items:center;gap:4px;min-width:0;overflow-x:auto;scrollbar-width:none;}
[data-claude-terminal-header='add'],[data-claude-terminal-header='actions']{flex-shrink:0;}
[data-claude-lifted-tabs]:not(#claude-lifted-tabs) [data-claude-terminal-tab]{min-width:0!important;max-width:100%!important;}
[data-claude-terminal-tab]{display:flex;flex:0 1 auto;align-items:center;gap:2px;min-width:52px;height:24px;padding:0 2px 0 8px;overflow:hidden;border-radius:6px;color:var(--cs-ink-2,currentColor);font-size:14px;white-space:nowrap;cursor:pointer;-webkit-app-region:no-drag;}
[data-claude-terminal-tab] > span{min-width:0;max-width:140px;overflow:hidden;}
[data-claude-terminal-tab]:hover{background:var(--cs-quiet-fill-hover);}
[data-claude-terminal-tab][aria-selected='true']{flex-shrink:0;background:var(--cs-quiet-fill-on);color:var(--cs-ink,currentColor);}
[data-claude-terminal-tab]:focus-visible{outline:0;box-shadow:inset 0 0 0 1px var(--cs-accent,var(--theme-primary,currentColor));}
[data-claude-terminal-tab] > [data-claude-terminal-action]{flex-shrink:0;width:20px;height:20px;color:var(--cs-ink-3,currentColor);}
[data-claude-terminal-header='tabs'][data-claude-compact]{> [aria-selected='false'] > [data-claude-terminal-action]{display:none;}
> [aria-selected='false']{padding-right:8px;}}
[data-claude-terminal-tab][aria-selected='true'] > [data-claude-terminal-action],[data-claude-terminal-tab] > [data-claude-terminal-action]:hover{color:var(--cs-ink,currentColor);}
[data-claude-terminal-tab] > [data-claude-terminal-action] > svg{width:12px;height:12px;}}
${$T}[data-claude-expanded='terminal'] [data-tree-split] > div:not(:has([data-tree-group='grp-terminal'])):not(:has([data-tree-group='grp-sessions'])){display:none!important;}
${$T}[data-claude-expanded='terminal'] [data-tree-split] > div:has([data-tree-group='grp-terminal']):not(:has([data-tree-group='grp-sessions'])){flex:1 1 0%!important;max-width:none!important;max-height:none!important;}
${$T}[data-claude-expanded='terminal'] [data-tree-split] > div > [data-tree-group='grp-terminal']:not([data-pane-host]):not(#claude-terminal-expanded){margin-top:var(--cs-card-top,40px)!important;}
${$T}[data-claude-expanded='files'] [data-tree-split] > div:not(:has([data-tree-group='grp-files'])):not(:has([data-tree-group='grp-sessions'])){display:none!important;}
${$T}[data-claude-expanded='files'] [data-tree-split] > div:has([data-tree-group='grp-files']):not(:has([data-tree-group='grp-sessions'])){flex:1 1 0%!important;max-width:none!important;max-height:none!important;}
${$T}{[data-claude-files-header='true']{height:var(--cs-bar-height)!important;box-sizing:border-box!important;padding:var(--cs-bar-padding-top) 8px var(--cs-bar-padding-bottom) 14px!important;align-items:center!important;gap:var(--cs-bar-gap)!important;> div:first-child{flex:1 1 auto;min-width:0;}
> div:first-child > span{font-size:0!important;padding:0!important;}
> div:first-child > span > *{display:none!important;}
> div:first-child > span::before{content:var(--cs-text-files,'Files');font-size:14px;font-weight:400;line-height:20px;color:var(--cs-ink);}
> button{display:grid!important;place-items:center!important;width:var(--cs-bar-button-size)!important;height:var(--cs-bar-button-size)!important;border-radius:var(--cs-bar-button-radius)!important;color:var(--cs-ink-2)!important;transition:background-color 60ms cubic-bezier(.165,.84,.44,1)!important;opacity:1!important;}
> button:disabled{opacity:0.4!important;}
> button:hover,> button[aria-pressed='true']{background:var(--cs-quiet-fill-hover,var(--ui-row-hover-background))!important;color:var(--cs-ink)!important;}
> button .codicon{font-size:16px!important;}
> [data-claude-terminal-header='files-actions']{display:flex;align-items:center;gap:var(--cs-bar-gap);}}
div[data-claude-has~="child-project-tree"]:has(> [data-claude-files-header='true']){container-type:inline-size;}}
@container (max-width:260px){${$T}{[data-claude-files-header='true']{padding:0 4px!important;gap:0!important;> div:first-child{flex:1 1 0!important;overflow:hidden;}
> div:first-child > span::before{content:''!important;}
> [data-claude-terminal-header='files-actions']{gap:0;margin-left:0;}
button{width:var(--cs-bar-button-size)!important;min-width:var(--cs-bar-button-size)!important;height:var(--cs-bar-button-size)!important;flex:none!important;}}}}
${$T}[data-claude-file-joined] [data-claude-preview-column] > [data-tree-group]:not([data-pane-host]):not(#claude-file-joined){margin-right:0!important;border-right-width:0!important;border-top-right-radius:0!important;border-bottom-right-radius:0!important;}
${$T}[data-claude-file-joined] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host]):not(#claude-file-joined){margin-left:0!important;border-top-left-radius:0!important;border-bottom-left-radius:0!important;}
${$T}[data-claude-file-joined] [data-pane-host^='preview-tile:']{border-bottom-right-radius:0!important;}
${$T}[data-claude-file-joined] [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:url:'],${$T}[data-claude-file-joined] [data-claude-preview-column] [data-zone-tabstrip] button[aria-label='New tab']{display:none!important;}
${$T}[data-claude-file-joined] [data-claude-preview-column] [data-panel-header],${$T}[data-claude-file-joined] [data-claude-preview-column] [data-zone-tabstrip]{background:var(--cs-card-bg)!important;}
${$T}[data-claude-file-joined] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host]):not(#claude-file-joined){border-left-color:var(--cs-file-divider,var(--cs-card-edge))!important;border-left-width:1px!important;}
${$T}[data-claude-file-joined] [data-claude-files-header='true'] > div:first-child > span::before{content:''!important;}
${$T}[data-claude-file-joined][data-claude-files-view='both']:not([data-claude-expanded]) [data-tree-split] > [data-claude-preview-column]:not(#claude-files-view){flex:0 0 calc(var(--cs-files-card,392px) - var(--cs-files-tree,240px))!important;min-width:0!important;}
${$T}[data-claude-file-joined][data-claude-files-view='both']:not([data-claude-expanded]) [data-tree-split] > [data-claude-side-column]:not(#claude-files-view){flex:0 0 var(--cs-files-tree,240px)!important;min-width:0!important;}
${$T}[data-claude-file-joined][data-claude-files-view='file'] [data-tree-split] > [data-claude-side-column]:not(#claude-files-view),${$T}[data-claude-file-joined][data-claude-files-view='tree'] [data-tree-split] > [data-claude-preview-column]:not(#claude-files-view){display:none!important;}
${$T}[data-claude-file-joined][data-claude-files-view='file']:not([data-claude-expanded]) [data-tree-split] > [data-claude-preview-column]:not(#claude-files-view){flex:0 0 var(--cs-files-card,392px)!important;min-width:0!important;}
${$T}[data-claude-file-joined][data-claude-files-view='tree']:not([data-claude-expanded]) [data-tree-split] > [data-claude-side-column]:not(#claude-files-view){flex:0 0 var(--cs-files-card,392px)!important;min-width:0!important;}
${$T}[data-claude-file-joined][data-claude-files-view='file'] [data-claude-preview-column] > [data-tree-group]:not([data-pane-host]):not(#claude-file-joined):not(#claude-files-view){margin-right:var(--cs-card-gap,4px)!important;border-right-width:1px!important;border-top-right-radius:var(--cs-card-radius,10px)!important;border-bottom-right-radius:var(--cs-card-radius,10px)!important;}
${$T}[data-claude-file-joined][data-claude-files-view='file'] [data-pane-host^='preview-tile:']{border-bottom-right-radius:calc(var(--cs-card-radius,10px) - 1px)!important;}
${$T}[data-claude-file-joined][data-claude-files-view='tree'] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host]):not(#claude-file-joined):not(#claude-files-view){margin-left:var(--cs-card-gap,4px)!important;border-top-left-radius:var(--cs-card-radius,10px)!important;border-bottom-left-radius:var(--cs-card-radius,10px)!important;}
${$T} [data-claude-file-actions]{display:none;}
${$T}[data-claude-file-joined][data-claude-files-view='file'] [data-claude-file-actions]{display:flex;flex-shrink:0;align-items:center;gap:var(--cs-bar-gap);margin-left:auto;padding-right:8px;}
${$T}[data-claude-expanded='files'][data-claude-file-joined] [data-tree-split] > [data-claude-preview-column]:not(#claude-files-expanded){display:flex!important;flex:1 1 0%!important;min-width:0!important;max-width:none!important;}
${$T}[data-claude-expanded='files'][data-claude-file-joined][data-claude-files-view='both'] [data-tree-split] > [data-claude-side-column]:not(#claude-files-expanded){flex:0 0 var(--cs-files-tree-wide,240px)!important;min-width:0!important;}
${$T}[data-claude-expanded='files'][data-claude-file-joined][data-claude-files-view='file'] [data-tree-split] > [data-claude-side-column]:not(#claude-files-expanded){display:none!important;}
${$T}[data-claude-file-joined] [data-claude-preview-column] [data-zone-tabstrip] > button[aria-label='Minimize']{display:none!important;}
${$T}{[data-claude-file-name]{gap:4px!important;border-bottom:0!important;}
[data-claude-file-name]::before{content:attr(data-claude-file-name);margin-right:auto;overflow:hidden;font-size:14px;color:var(--cs-ink-2);text-overflow:ellipsis;white-space:nowrap;}
[data-claude-file-name][data-claude-has~="child-claude-mode-rendered"][data-claude-has~="child-claude-mode-source"] > :is([data-claude-mode='rendered'],[data-claude-mode='source'])[class~='underline']{display:none!important;}
[data-claude-file-name]{> :is([data-claude-mode='rendered'],[data-claude-mode='source']):not([class~='underline']){display:grid!important;place-items:center;border-radius:6px;font-size:0!important;color:var(--cs-ink-2)!important;text-decoration:none!important;}
> :is([data-claude-mode='rendered'],[data-claude-mode='source']):not([class~='underline']):hover{color:var(--cs-ink)!important;}
> :is([data-claude-mode='rendered'],[data-claude-mode='source']):not([class~='underline'])::before{content:'';width:16px;height:16px;background:currentColor;-webkit-mask:var(--cs-file-mode-icon) center / contain no-repeat;mask:var(--cs-file-mode-icon) center / contain no-repeat;}
> [data-claude-mode='source']{--cs-file-mode-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 4.75 1.75 8 5 11.25M11 4.75 14.25 8 11 11.25M9.25 3.25l-2.5 9.5'/%3E%3C/svg%3E");}
> [data-claude-mode='rendered']{--cs-file-mode-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z'/%3E%3Ccircle cx='8' cy='8' r='2'/%3E%3C/svg%3E");}}
[data-claude-files-empty]{display:none;}}
${$T}[data-claude-files-view='empty'] [data-tree-group='grp-files'] [data-project-tree]{display:none!important;}
${$T}[data-claude-files-view='empty'] [data-claude-files-empty]{display:flex;flex:1 1 auto;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:0;padding:0 16px 40px;text-align:center;}
${$T}{[data-claude-files-empty]{> svg{width:22px;height:22px;margin-bottom:6px;color:var(--cs-ink-3,currentColor);}
> strong{font-size:14px;font-weight:500;color:var(--cs-ink);}
> span{font-size:13px;color:var(--cs-ink-3,currentColor);}}}
${$T} [data-claude-files-empty] > [data-claude-files-empty-split],${$T}[data-claude-files-view='split'] [data-claude-files-empty] > span:not([data-claude-files-empty-split]){display:none;}
${$T}[data-claude-files-view='split'] [data-claude-files-empty] > [data-claude-files-empty-split]{display:block;}
${$T}[data-claude-files-view='split'] [data-tree-group='grp-files'] div:has(> [data-project-tree]){display:grid!important;grid-template-columns:minmax(0,1fr) var(--cs-files-tree-wide,240px);grid-template-rows:auto auto minmax(0,1fr);}
${$T}[data-claude-files-view='split'] [data-tree-group='grp-files'] div[data-claude-has~="child-project-tree"] > [data-claude-files-header]{grid-column:1 / -1;grid-row:1;}
${$T}[data-claude-files-view='split'] [data-tree-group='grp-files'] [data-claude-tree-filter]{grid-column:2;grid-row:2;}
${$T}[data-claude-files-view='split'] [data-tree-group='grp-files'] :is([data-project-tree],[data-claude-tree-results]){grid-column:2;grid-row:3;}
${$T}[data-claude-files-view='split'] [data-claude-files-empty]{display:flex;grid-column:1;grid-row:2 / 4;border-right:1px solid var(--cs-file-divider,var(--cs-card-edge));flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:0;padding:0 16px 40px;text-align:center;}
${$T}[data-claude-file-over][data-claude-files-view='file'] [data-tree-split] > [data-claude-preview-column]:not(#claude-file-over){position:fixed!important;left:var(--cs-over-x)!important;top:var(--cs-over-y)!important;width:var(--cs-over-w)!important;height:var(--cs-over-h)!important;display:flex!important;flex:none!important;min-width:0!important;max-width:none!important;z-index:22;}
${$T}[data-claude-file-over][data-claude-files-view='file'] [data-claude-preview-column] > [data-tree-group]:not([data-pane-host]):not(#claude-file-over):not(#claude-card){margin:0!important;width:100%!important;height:100%!important;}
${$T}[data-claude-file-over][data-claude-files-view='file'] [data-claude-preview-column] > [role='separator']{display:none!important;}
${$T}[data-claude-file-over][data-claude-files-view='tree'] [data-tree-split] > [data-claude-preview-column]:not(#claude-file-over){display:none!important;}
${$T}[data-claude-file-over][data-claude-files-view='file'] [data-claude-file-actions]{display:flex;flex-shrink:0;align-items:center;gap:var(--cs-bar-gap);margin-left:auto;padding-right:8px;}
${$T}[data-claude-file-over] [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:url:'],${$T}[data-claude-file-over] [data-claude-preview-column] [data-zone-tabstrip] button[aria-label='New tab'],${$T}[data-claude-file-over] [data-claude-preview-column] [data-zone-tabstrip] > button[aria-label='Minimize']{display:none!important;}
${$T} [data-tree-split] [role='separator']{--ui-sash-hover-border: color-mix(in srgb, var(--cs-ink, currentColor) 22%, transparent);}
${$T}[data-claude-files-hidden='true'] [data-tree-split] > div:has(> [data-tree-group='grp-files']),${$T}[data-claude-files-hidden='true'] [data-tree-split] > div[data-claude-has~="child-tree-split-div-tree-group-grp-files"]:not([data-claude-has~="child-tree-split-div-not-style-display-none-tree-gro"]){display:none!important;}
${$H} [data-claude-pet-passthrough]{pointer-events:none!important;}
${$T}{[data-titlebar-cluster]:not([data-claude-titlebar-aligned]){top:var(--cs-bar-controls-top)!important;}
[data-pane-host]:not([data-pane-host='workspace']){border-bottom-left-radius:calc(var(--cs-card-radius) - 1px)!important;border-bottom-right-radius:calc(var(--cs-card-radius) - 1px)!important;overflow:hidden!important;}
[data-tree-split] > div:not([data-claude-has~="child-tree-group-grp-sessions-tree-group-grp-main"]) > [role='separator'] > span:first-child{opacity:0!important;}
[data-project-tree] .row-hover{font-size:14px!important;}
[data-tree-group] .group\\/project-header span:is(.uppercase,[data-pane-self-label]){font-family:inherit!important;font-size:13px!important;font-weight:500!important;letter-spacing:normal!important;text-transform:none!important;color:var(--cs-ink,var(--ui-text-primary))!important;}
[data-tree-split] > div > [data-tree-group]:not([data-tree-group='grp-sessions']):not([data-tree-group='grp-main']):not([data-claude-has~="tree-tab-workspace"]) [data-slot='pane-tab'] span.truncate{font-size:13px!important;}
[data-tour='sessions-sidebar']{div[data-claude-has~="search-field"]{padding:0 8px 0 9px!important;opacity:1!important;}
div[data-claude-has~="search-field"] > svg{margin-right:2.2px!important;color:var(--cs-search-text,var(--cs-ink-3))!important;}}
&{--cs-tool-well: color-mix(in srgb, var(--ui-base, #141413) 5%, var(--ui-editor-surface-background, Canvas));--cs-code-text: #3760BF;--cs-code-str: #587539;--cs-code-cmd: #007197;--cs-code-kw: #9854F1;--cs-code-fn: #2E7DE9;--cs-code-num: #B15C00;--cs-code-flag: #8C6C3E;--cs-code-op: #006A83;--cs-code-com: #848CB5;}}
${$H}[data-hermes-theme='claude-chat']{--cs-tool-well: #F0EEE6;}
${$T}[data-hermes-mode='dark']{--cs-tool-well: #1A1B26;--cs-code-text: #C0CAF5;--cs-code-str: #9ECE6A;--cs-code-cmd: #2AC3DE;--cs-code-kw: #BB9AF7;--cs-code-fn: #7AA2F7;--cs-code-num: #FF9E64;--cs-code-flag: #E0AF68;--cs-code-op: #89DDFF;--cs-code-com: #565F89;}
${$T}{[data-tool-row] button[aria-expanded] > span > span > span[class*='size-3.5']:first-child{display:none!important;}
[data-tool-row][data-tool-open]{border:1px solid var(--cs-tone-2d2d2d)!important;border-radius:8px!important;> div:first-child{border-bottom:0!important;}
pre{margin:0 2px 2px;border-radius:6px;background:var(--cs-tool-well)!important;}}}
${$H}[data-hermes-theme='claude-chat']{--cs-tool-card: rgb(0 0 0 / 10%);}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--cs-tool-card: rgb(255 255 255 / 10%);}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark'] :is([data-claude-tool-stack],[data-claude-stack]){--cs-ink-2: #C3C2B7;}
${$H}[data-hermes-theme='claude-chat']:not([data-hermes-mode='dark']) :is([data-claude-tool-stack],[data-claude-stack]){--cs-ink-3: #898781;}
${$T}{[data-slot='aui_assistant-message-content'] :is([data-tool-row],[data-tool-summary])[data-conversation-scaffold]{opacity:1!important;transition:none!important;}
[data-claude-stack]{:is([data-tool-summary],[data-tool-row] > div:first-child) .whitespace-nowrap{font-size:calc(13px * var(--chat-text-scale,1))!important;line-height:calc(19px * var(--chat-text-scale,1))!important;}
:is([data-tool-summary],[data-tool-row] > div:first-child) .whitespace-nowrap:not(.text-destructive,[class*='amber']){color:var(--cs-ink-3);}
:is([data-tool-summary]:hover,[data-tool-row]:is(:hover,[data-tool-open]) > div:first-child) .whitespace-nowrap:not(.text-destructive,[class*='amber']){color:var(--cs-ink-2);}
[data-slot='timeline-timestamp']{display:none!important;}}
[data-tool-group] [data-tool-summary] button .whitespace-nowrap,[data-tool-row] button[aria-expanded] .whitespace-nowrap{font-size:calc(14px * var(--chat-text-scale,1))!important;}
[data-tool-group][data-claude-has~="child-tool-summary"]{> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker):not(:empty){gap:0!important;margin-top:6px;overflow:hidden;border:1px solid var(--cs-tool-card,var(--cs-tone-333332));border-radius:10px;}
> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > [data-tool-row],> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > * > [data-tool-row]{border:0!important;border-radius:0!important;}
> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > [data-tool-row] + [data-tool-row],> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > * + * > [data-tool-row]{border-top:1px solid var(--cs-tool-card,var(--cs-tone-333332))!important;}
> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > [data-tool-row] > div:first-child,> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > * > [data-tool-row] > div:first-child{padding:7px 12px!important;border-bottom:0!important;}}
[data-tool-group]:not([data-claude-has~="child-tool-summary"]){[data-tool-row][data-tool-open]{border:0!important;border-radius:0!important;}
[data-tool-row][data-tool-open] > div:first-child{padding:0!important;border-bottom:0!important;}}
[data-tool-group]:not([data-claude-has~="child-tool-summary"],[data-claude-stack]){[data-tool-row][data-tool-open] > div:nth-child(2){margin:6px 0 4px!important;}
[data-tool-row][data-tool-open] > div:nth-child(2):has([data-claude-payload]){padding:12px 14px!important;border:1px solid var(--cs-tool-card,var(--cs-tone-333332))!important;border-radius:10px!important;background:transparent!important;}}
[data-tool-row][data-tool-open]{> div:nth-child(2){width:auto!important;min-width:0;grid-template-columns:minmax(0,1fr);margin:0 12px 12px;padding:8px 10px!important;border:1px solid var(--cs-tool-card,var(--cs-tone-333332));border-radius:8px;background:var(--cs-tool-well);}
> div:nth-child(2) pre:not([data-claude-payload] *){max-height:400px!important;margin:0!important;padding:4px 0 0!important;background:transparent!important;font-family:ui-monospace,'Cascadia Mono',Consolas,monospace!important;font-size:calc(12px * var(--chat-text-scale,1))!important;line-height:calc(17px * var(--chat-text-scale,1))!important;}
> div:nth-child(2) code{font-family:ui-monospace,'Cascadia Mono',Consolas,monospace!important;font-size:calc(12px * var(--chat-text-scale,1))!important;line-height:calc(17px * var(--chat-text-scale,1))!important;}}
[data-tool-row]{button[aria-expanded] > span > span > span[class*='size-3.5']:first-child:has([role='status'] .glyph-spinner){display:inline-grid!important;}
[role='status'][data-claude-has~="glyph-spinner"] > *{visibility:hidden;}}
[data-tool-row] [role='status'][data-claude-has~="glyph-spinner"],[data-tool-group][data-claude-has~="tool-row-role-status-glyph-spinner"] > [data-tool-summary] button::before{position:relative;}
[data-tool-row] [role='status'][data-claude-has~="glyph-spinner"]::before,[data-tool-group][data-claude-has~="tool-row-role-status-glyph-spinner"] > [data-tool-summary] button::before{content:'';flex:none;display:block;width:12px;height:12px;background:${WORKING_DOTS};animation:claude-working-turn 1.6s steps(8) infinite;}
[data-tool-row] [role='status'][data-claude-has~="glyph-spinner"]::before{position:absolute;inset:1px;width:auto;height:auto;}
[data-tool-group][data-claude-has~="tool-row-role-status-glyph-spinner"] > [data-tool-summary] button{align-items:center!important;gap:8px!important;}}
@media (prefers-reduced-motion:reduce){${$T} [data-tool-row] [role='status'][data-claude-has~="glyph-spinner"]::before,${$T} [data-tool-group][data-claude-has~="tool-row-role-status-glyph-spinner"] > [data-tool-summary] button::before{animation:none;}}
${$T}{[data-tool-group]{.tool-ticker button[aria-expanded] .whitespace-nowrap{font-size:calc(14px * var(--chat-text-scale,1))!important;}
.tool-ticker [data-tool-row]{border:0!important;border-radius:0!important;}
.tool-ticker [data-tool-row] > div:first-child{padding:0!important;border:0!important;}}
[data-slot='aui_user-message-root'] button[aria-label='Stop']{display:none!important;}
[data-tool-group],[data-tool-group] > div:not([data-tool-summary]){grid-template-columns:minmax(0,1fr)!important;}
[data-tool-group] [data-tool-summary] > div{min-width:0;}
[data-claude-payload-host] > :is(button,pre):not([data-claude-payload] *),[data-claude-payload-skip]{display:none!important;}
[data-claude-payload-host='product'] > :not([data-claude-payload]){display:none!important;}
[data-claude-payload]{display:grid;gap:8px;}
[data-claude-payload-empty]{font-size:calc(13px * var(--chat-text-scale,1));line-height:calc(19px * var(--chat-text-scale,1));color:var(--cs-ink-3);}
[data-tool-row] [data-claude-payload] pre{max-height:400px!important;margin:0!important;padding:0!important;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:transparent!important;font-family:ui-monospace,'Cascadia Mono',Consolas,monospace!important;font-size:calc(12px * var(--chat-text-scale,1))!important;line-height:calc(17px * var(--chat-text-scale,1))!important;}
[data-claude-payload-well]{display:flex;align-items:flex-start;gap:8px;min-width:0;padding:4px 8px;border-radius:8px;background:var(--cs-tool-well);box-shadow:0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent);}
[data-tool-row] [data-claude-payload] pre[data-claude-payload-code][data-claude-payload-code]{flex:1;min-width:0;max-height:10.5lh!important;color:var(--cs-code-text)!important;}
[data-claude-payload-copy]{display:flex;flex-shrink:0;align-items:center;height:calc(17px * var(--chat-text-scale,1));color:var(--cs-ink-3);font-size:12px;opacity:0;transition:color 60ms,opacity 60ms cubic-bezier(.32,.72,0,1);}
:is([data-tool-row][data-tool-open]:hover,[data-claude-payload]:focus-within) [data-claude-payload-copy]{opacity:1;transition-duration:60ms,120ms;transition-delay:0s,100ms;}
[data-claude-payload-copy]:is(:hover,:focus-visible){color:var(--cs-ink-2);outline:none;}}
@media (prefers-reduced-motion:reduce){${$T} [data-claude-payload-copy]{transition:none!important;}}
${$T}{[data-claude-payload-code]{[data-t='str']{color:var(--cs-code-str);}
[data-t='cmd']{color:var(--cs-code-cmd);}
[data-t='kw']{color:var(--cs-code-kw);}
[data-t='fn']{color:var(--cs-code-fn);}
[data-t='num']{color:var(--cs-code-num);}
[data-t='flag']{color:var(--cs-code-flag);}
[data-t='op']{color:var(--cs-code-op);}
[data-t='com']{color:var(--cs-code-com);font-style:italic;}}
[data-tool-row][data-tool-open] > div:nth-child(2):has([data-claude-payload]){padding:0!important;border:0!important;background:transparent!important;}
[data-claude-stack='closed']{display:none!important;}
[data-claude-tool-stack]{margin-top:16px;}
[data-claude-tool-stack]:has(> button[aria-expanded='false']){margin-bottom:16px;}
[data-claude-tool-stack]{> button{display:flex;align-items:center;gap:6px;max-width:100%;min-width:0;min-height:24px;border-radius:6px;color:var(--cs-ink-3,var(--ui-text-tertiary));font-size:13px;font-weight:400;line-height:19px;text-align:left;}
> button:is(:hover,[aria-expanded='true']){color:var(--cs-ink-2,var(--ui-text-secondary));}
> button:focus-visible{color:var(--cs-ink-2,var(--ui-text-secondary));outline:none;box-shadow:inset 0 0 0 1px var(--cs-accent,var(--theme-primary,currentColor));}}
[data-claude-tool-stack-label]{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-tool-stack-file]{color:var(--cs-ink,var(--foreground));cursor:pointer;}
[data-claude-tool-stack-file]:hover{text-decoration:underline;text-underline-offset:3px;}
[data-claude-tool-stack-time]{flex-shrink:0;font-variant-numeric:tabular-nums;color:var(--cs-ink-3,var(--ui-text-tertiary));}
[data-claude-tool-stack-clause][data-error]{color:var(--cs-tone-ec7e7e,#EC7E7E);}
[data-claude-tool-stack-diff]{display:inline-flex;flex-shrink:0;gap:4px;font-size:12px;font-weight:500;font-variant-numeric:tabular-nums;line-height:16px;}
[data-claude-tool-stack-diff][hidden]{display:none;}
[data-claude-tool-stack-diff]{> span{padding:0 6px;border-radius:4px;}
> [data-add]{color:var(--ui-diff-add-border);background:color-mix(in srgb,var(--ui-diff-add-border) 20%,transparent);}
> [data-del]{color:var(--ui-diff-remove-border);background:color-mix(in srgb,var(--ui-diff-remove-border) 20%,transparent);}}
[data-claude-tool-stack-spinner]{display:inline-block;width:12px;height:12px;margin-right:6px;vertical-align:-1px;background:${WORKING_DOTS};animation:claude-working-turn 1.6s steps(8) infinite;}
[data-claude-tool-stack]{.codicon{flex-shrink:0;margin-left:-4px;font-size:12px;transition:transform 60ms;}
> button[aria-expanded='true'] .codicon{transform:rotate(90deg);}}}
@media (prefers-reduced-motion:reduce){${$T}{[data-claude-tool-stack] .codicon{transition:none;}
[data-claude-tool-stack-spinner]{animation:none;}}}
${$T}{[data-claude-stack]{:is([data-tool-summary],[data-tool-row] > div:first-child) .codicon-chevron-right::before{content:'\\eb70';}
:is([data-tool-summary],[data-tool-row] > div:first-child) [class*='disclosure-caret-rest']{opacity:1!important;color:var(--cs-ink-3);}
:is([data-tool-summary],[data-tool-row] > div:first-child) .codicon-chevron-right{transition-duration:60ms!important;}
[data-tool-row][data-tool-open] > div:nth-child(2):has([data-claude-payload]){margin:0!important;padding:6px 0 2px!important;}}
[data-claude-stack='open']{margin:0!important;padding:6px 8px;border:1px solid var(--cs-tool-card,var(--cs-tone-333332));border-bottom-width:0;}
[data-claude-stack='open'][data-claude-stack-first]{margin-top:6px!important;border-radius:10px 10px 0 0;}
[data-claude-stack='open'][data-claude-stack-last]{margin-bottom:16px!important;border-bottom-width:1px;border-radius:0 0 10px 10px;}
[data-claude-stack='open'][data-claude-stack-first][data-claude-stack-last]{border-radius:10px;}
[data-claude-stack='open'][data-claude-has~="child-tool-summary"]{padding:0;}
[data-claude-stack='open'][data-claude-has~="child-tool-summary"] > [data-tool-summary]{display:none!important;}
[data-tool-group][data-claude-stack='open'][data-claude-has~="child-tool-summary"]{> div:not([data-tool-summary]){margin:0!important;border:0!important;border-radius:0!important;}
> div:not([data-tool-summary]) [data-tool-row]{padding:6px 8px;}
> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > [data-tool-row] > div:first-child,> div:not([data-tool-summary]):not([data-claude-has~="tool-ticker"]):not(.tool-ticker) > * > [data-tool-row] > div:first-child{padding:0!important;}}
[data-claude-stack='open'][data-slot='tool-block'][data-file-edit][data-tool-open]{background:transparent!important;border-color:var(--cs-tool-card,var(--cs-tone-333332))!important;border-radius:0!important;box-shadow:none!important;}
[data-claude-stack='open'][data-claude-stack-first][data-slot='tool-block'][data-file-edit][data-tool-open]{border-radius:10px 10px 0 0!important;}
[data-claude-stack='open'][data-claude-stack-last][data-slot='tool-block'][data-file-edit][data-tool-open]{border-radius:0 0 10px 10px!important;}
[data-claude-stack='open'][data-claude-stack-first][data-claude-stack-last][data-slot='tool-block'][data-file-edit][data-tool-open]{border-radius:10px!important;}
[data-claude-stack='open'][data-slot='tool-block'][data-file-edit][data-tool-open]{> div:first-child{padding:0!important;}
> div:first-child button[aria-expanded] .whitespace-nowrap{font-size:13px!important;line-height:19px!important;}
> div:nth-child(2){margin:6px 0 2px!important;padding:0!important;overflow:hidden;border-radius:8px;background:var(--cs-diff-card-surface)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent);}
> div:nth-child(2) [data-slot='file-diff-panel']{margin:0!important;}}
[data-tool-row] > div:first-child button[aria-label='Dismiss']{opacity:0!important;}
[data-tool-row]:is(:hover,:focus-within) > div:first-child button[aria-label='Dismiss']{opacity:1!important;}
[data-tool-row][data-file-edit][data-tool-open] > div:nth-child(2){border:0!important;}
[data-claude-payload-prompt]{color:var(--cs-ink-2);user-select:none;}
[data-claude-payload-out]{padding:2px 2px 0!important;color:var(--cs-ink-2)!important;}
[data-claude-payload-exit]{font-size:13px;line-height:19px;color:var(--cs-ink-3);}
[data-claude-payload-exit][data-failed]{color:var(--cs-tone-ec7e7e);}
[data-tool-row][data-file-edit][data-tool-open]{> div:nth-child(2) > .text-destructive{display:grid;gap:4px;padding:4px 8px;font-size:11px!important;line-height:17px!important;color:var(--cs-tone-ec7e7e);}
> div:nth-child(2) > .text-destructive::after{content:var(--cs-text-not-applied,'Not applied');color:var(--cs-ink-2);}}}
@keyframes claude-approval-in{from{opacity:0;}}
${$T}{[data-slot='tool-approval-card']{display:grid;gap:12px;padding:12px;animation:claude-approval-in 160ms ease-out;> :is(div,pre){padding:0!important;}
> div:first-child > span:first-of-type,:is([data-approval-deny],[data-approval-run]){font-size:0!important;}
> div:first-child > span:first-of-type::before{content:var(--cs-text-approval-question,'Allow Hermes to run this command?');font-size:13px;color:var(--cs-ink);}
[data-approval-deny]::before{content:var(--cs-text-approval-deny,'Deny');font-size:12px;}
[data-approval-run]::before{content:var(--cs-text-approval-allow-once,'Allow once');font-size:12px;}
[data-approval-run] > span{font-size:12px;}}}
@media (prefers-reduced-motion:reduce){${$T} [data-slot='tool-approval-card']{animation:none;}}
@keyframes claude-working-turn{to{transform:rotate(360deg);}}
${$T}{:is([data-slot='aui_turn-activity'],[data-slot='aui_response-loading']){.dither{position:relative;background:none!important;color:transparent!important;opacity:1!important;-webkit-mask:none!important;mask:none!important;animation:none!important;}
.dither::before{content:'';position:absolute;inset:0;background:${WORKING_DOTS};animation:claude-working-turn 1.6s steps(8) infinite;}}}
@media (prefers-reduced-motion:reduce){${$T} :is([data-slot='aui_turn-activity'],[data-slot='aui_response-loading']) .dither::before{animation:none;}}
${$T}{:is([data-slot='aui_turn-activity'],[data-slot='aui_response-loading']):not([aria-label='Summarizing thread']){gap:16px!important;min-height:20px;}
:is([data-slot='aui_turn-activity'],[data-slot='aui_response-loading']):not([aria-label='Summarizing thread']){.dither{width:18px!important;height:18px!important;flex:0 0 18px;}
.dither::before{background-size:6px 6px;background-image:radial-gradient(circle,#D97757 2px,transparent 2.5px),radial-gradient(circle,#D97757 2px,transparent 2.5px),radial-gradient(circle,#D97757 2px,transparent 2.5px),radial-gradient(circle,#D97757 2px,transparent 2.5px);}
.shimmer{font-size:13px!important;line-height:20px!important;color:var(--cs-ink-2)!important;}}
[data-tour='sessions-sidebar']{div[data-claude-has~="search-field"]{position:relative;cursor:pointer;}
div[data-claude-has~="search-field"]:hover{background:var(--cs-tone-333333)!important;}
div[data-claude-has~="search-field"]:hover::before,div[data-claude-has~="search-field"]:hover::after,div[data-claude-has~="search-field"]:has(> input:focus-visible)::before,div[data-claude-has~="search-field"]:has(> input:focus-visible)::after{position:absolute;top:50%;transform:translateY(-50%);pointer-events:none;display:inline-grid;min-width:16px;height:16px;box-sizing:border-box;place-items:center;padding:0 4px;border:1px solid var(--cs-tone-4a4a48);border-radius:4px;color:var(--cs-tone-a5a49a);font:inherit;font-size:10.5px;line-height:14px;}
div[data-claude-has~="search-field"]:hover::before,div[data-claude-has~="search-field"]:has(> input:focus-visible)::before{content:'Ctrl';right:28px;}
div[data-claude-has~="search-field"]:hover::after,div[data-claude-has~="search-field"]:has(> input:focus-visible)::after{content:'K';right:8px;}
div[data-claude-has~="search-field"] > input{cursor:pointer;}}}
html[data-claude-palette-mirror] :is([role='dialog']:has(> [cmdk-root]),[data-slot='dialog-overlay']){visibility:hidden!important;animation:none!important;transition:none!important;}
${$T} [role='dialog']:has(> [cmdk-root]){top:clamp(calc(var(--titlebar-height,34px) + 16px),calc((100vh - min(440px,60vh) - 130px) / 2),15vh)!important;width:min(668px,calc(100vw - 32px))!important;max-width:none!important;translate:-50% 0!important;transform-origin:top!important;overflow:hidden;border:1px solid var(--cs-menu-edge)!important;border-radius:14px!important;background:var(--cs-menu-bg)!important;box-shadow:0 25px 50px -12px rgb(0 0 0 / 25%)!important;}
@media (min-width:1024px){${$T} [role='dialog']:has(> [cmdk-root]){top:clamp(calc(var(--titlebar-height,34px) + 16px),calc((100vh - min(440px,60vh) - 130px) / 2),25vh)!important;}}
@media (prefers-reduced-motion:no-preference){${$T}{[role='dialog']:has(> [cmdk-root])[data-state='open']{animation:claude-pop-in 200ms cubic-bezier(.165,.84,.44,1) both!important;}
[role='dialog']:has(> [cmdk-root])[data-state='closed']{animation:claude-pop-out 120ms cubic-bezier(.32,.72,0,1) both!important;}
[data-claude-search-panel]{transform-origin:top;animation:claude-pop-in 200ms cubic-bezier(.165,.84,.44,1) both;}}}
${$T}{[role='dialog'][data-claude-has~="child-cmdk-root"]{[data-slot='command-input-wrapper']{height:56px!important;padding:0 22px!important;border-bottom:1px solid var(--cs-menu-edge)!important;}
[data-slot='command-input-wrapper'] > svg{display:none!important;}
[cmdk-input]{font-size:15px!important;}
[cmdk-list]{max-height:min(440px,60vh)!important;padding:6px 9px 8px!important;}
[cmdk-group-heading]{padding:10px 12px 6px!important;color:var(--cs-ink-3)!important;font-size:12.5px!important;font-weight:500!important;letter-spacing:normal!important;text-transform:none!important;}
[data-slot='command-item']{min-height:36px!important;padding:0 12px!important;border-radius:8px!important;color:var(--cs-rail-ink,var(--cs-ink))!important;font-size:14px!important;}
[data-slot='command-item'][data-selected='true']{background:var(--cs-tone-313130)!important;color:var(--cs-ink)!important;}
[data-slot='kbd']{border:1px solid var(--cs-tone-4a4a48)!important;border-radius:4px!important;background:transparent!important;color:var(--cs-tone-a5a49a)!important;}}
[data-claude-palette-foot]{display:flex;height:40px;align-items:center;gap:22px;padding:0 22px;border-top:1px solid var(--cs-menu-edge);color:var(--cs-ink-3);font-size:12.5px;> span{display:inline-flex;align-items:center;gap:6px;}}}
html:not([data-claude-chat-look='true']) [data-claude-palette-foot]{display:none!important;}
html:not([data-claude-chat-look='true']) [data-claude-search-dialog]{display:none!important;}
${$T}{[data-claude-search-dialog]{position:fixed;inset:0;z-index:var(--z-modal,130);display:grid;place-items:center;background:var(--cs-backdrop,rgb(0 0 0 / 50%));}
[data-claude-search-panel]{display:flex;box-sizing:border-box;width:min(668px,calc(100vw - 32px));height:min(580px,calc(100vh - 48px));flex-direction:column;overflow:hidden;border:1px solid var(--cs-menu-edge);border-radius:14px;background:var(--cs-menu-bg);color:var(--cs-ink);box-shadow:0 25px 50px -12px rgb(0 0 0 / 25%);font-size:14px;}
[data-claude-search-head]{display:flex;height:52px;flex:none;align-items:center;gap:8px;padding:0 14px 0 22px;> input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--cs-ink);font:inherit;font-size:15px;}
> input::placeholder{color:var(--cs-search-text,var(--cs-ink-3));}}
[data-claude-search-close]{display:grid;width:28px;height:28px;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--cs-ink-2);cursor:pointer;}
[data-claude-search-close]:hover{background:var(--cs-solid-hover);}
[data-claude-search-tabs]{display:flex;flex:none;gap:2px;overflow-x:auto;scrollbar-width:none;padding:0 16px 12px;border-bottom:1px solid var(--cs-menu-edge);> button{flex:none;white-space:nowrap;height:28px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--cs-ink-3);font:inherit;font-size:14px;cursor:pointer;}
> button:hover{color:var(--cs-ink);}
> button[aria-selected='true']{background:var(--cs-tone-313130);color:var(--cs-ink);font-weight:600;}}
[data-claude-search-list]{flex:1;min-height:0;overflow-y:auto;padding:8px 9px;}
[data-claude-search-heading]{padding:10px 12px 6px;color:var(--cs-ink-3);font-size:12.5px;}
[data-claude-search-row]{display:flex;height:36px;align-items:center;gap:10px;padding:0 12px;border-radius:8px;color:var(--cs-rail-ink,var(--cs-ink));cursor:default;}
[data-claude-search-row] > .codicon{width:16px;flex:none;font-size:14px;}
[data-claude-search-row][aria-selected='true']{background:var(--cs-tone-313130);color:var(--cs-ink);}
[data-claude-search-row][aria-selected='true'] [data-claude-search-title]{font-weight:600;}
[data-claude-search-title]{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-search-meta]{flex:none;color:var(--cs-ink-3);font-size:12.5px;}
[data-claude-search-more],[data-claude-search-enter]{display:none;}
[data-claude-search-row][aria-selected='true'] [data-claude-search-meta]{display:none;}
[data-claude-search-row][data-claude-search-state][aria-selected='true'] [data-claude-search-meta]{display:block;}
[data-claude-search-row][data-claude-search-state] :is([data-claude-search-more],[data-claude-search-enter]){display:none!important;}
[data-claude-search-row][data-claude-search-state]{cursor:pointer;}
[data-claude-search-row][data-claude-search-state]:hover [data-claude-search-meta]{text-decoration:underline;text-underline-offset:3px;}
[data-claude-search-row][aria-selected='true'] :is([data-claude-search-more],[data-claude-search-enter]){display:grid;}
[data-claude-search-more]{width:24px;height:22px;place-items:center;border:0;border-radius:5px;background:transparent;color:var(--cs-ink-2);cursor:pointer;}
[data-claude-search-more]:hover{background:var(--cs-solid-hover);}
[data-claude-search-enter]{color:var(--cs-ink-3);font-size:12px;}
[data-claude-search-empty]{display:grid;height:100%;min-height:160px;place-content:center;justify-items:center;gap:10px;color:var(--cs-ink-2);text-align:center;> p{margin:0;color:var(--cs-ink);font-size:15px;}
> button{height:28px;padding:0 12px;border:0;border-radius:7px;background:var(--cs-tone-313130);color:var(--cs-ink);font:inherit;font-size:13px;font-weight:600;cursor:pointer;}}
[data-claude-search-foot]{display:flex;height:40px;flex:none;align-items:center;gap:22px;padding:0 22px;border-top:1px solid var(--cs-menu-edge);color:var(--cs-ink-3);font-size:12.5px;}
[data-claude-search-foot] > span{display:inline-flex;align-items:center;gap:6px;}
:is([data-claude-search-foot],[data-claude-search-row-menu],[data-claude-palette-foot]) kbd{display:inline-grid;min-width:16px;height:16px;box-sizing:border-box;place-items:center;padding:0 4px;border:1px solid var(--cs-tone-4a4a48);border-radius:4px;color:var(--cs-tone-a5a49a);font:inherit;font-size:10.5px;line-height:14px;}
[data-claude-search-row-menu]{position:fixed;z-index:1;box-sizing:border-box;width:280px;padding:6px;border:1px solid var(--cs-menu-edge);border-radius:10px;background:var(--cs-menu-bg);box-shadow:0 12px 32px var(--cs-menu-shadow);}
[data-claude-search-row-menu-head]{display:grid;gap:2px;padding:6px 8px 8px;margin-bottom:4px;border-bottom:1px solid var(--cs-menu-edge);> strong{font-weight:600;}
> span{color:var(--cs-ink-3);font-size:12.5px;}}
[data-claude-search-row-menu]{> button{display:flex;width:100%;height:32px;align-items:center;justify-content:space-between;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--cs-ink);font:inherit;cursor:pointer;}
> button:is(:hover,:focus-visible){background:var(--cs-tone-313130);outline:none;}}
[data-claude-ascii-host]:not(#claude-ascii-none){isolation:isolate;background:var(--cs-canvas)!important;}
[data-claude-ascii-host] :is([data-slot='thread'],div:has(> [data-slot='composer-bounds']),[data-slot='composer-bounds'],[data-slot='aui_thread-viewport'],[data-slot='aui_thread-content']){background:transparent!important;}
[data-claude-ascii-backdrop]{position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none;}}
html:not([data-claude-chat-look='true']) [data-claude-ascii-backdrop]{display:none!important;}
${$T}{[data-tree-split]{> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']):not([style*='flex: 0 0']):not([style*='flex:0 0']){flex:0 0 var(--cs-rail-width,288px)!important;min-width:0!important;max-width:var(--cs-rail-width,288px)!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']):not([style*='flex: 0 0']):not([style*='flex:0 0']) [data-tour='sessions-sidebar']{width:100%!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0']{--cs-split-scale: 1 !important;}}}
@media (min-resolution:1.2dppx){${$T} [data-tree-split] > div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0']{--cs-split-scale: .8 !important;}}
@media (min-resolution:1.45dppx){${$T} [data-tree-split] > div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0']{--cs-split-scale: .667 !important;}}
@media (min-resolution:1.95dppx){${$T} [data-tree-split] > div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0']{--cs-split-scale: .5 !important;}}
${$T}{[data-tour='sessions-sidebar'] .session-row-tail{display:none!important;}
[data-tour='sessions-sidebar'] button[data-session-actions]{width:24px!important;height:24px!important;margin-right:-4px;border-radius:6px!important;}
[data-zone-tabstrip='grp-sessions']{[role='tablist']{flex:0 0 auto!important;align-self:center;gap:0;box-sizing:border-box;width:var(--cs-app-switch-width);height:var(--cs-bar-button-size);padding:var(--cs-app-switch-padding);border-radius:var(--cs-app-switch-radius);background:var(--cs-switch-track);}
[data-slot='pane-tab']{height:var(--cs-app-switch-segment-height)!important;border:0!important;border-radius:var(--cs-app-switch-segment-radius)!important;background:transparent!important;box-shadow:none!important;color:var(--cs-ink-3)!important;}
[data-slot='pane-tab']::before,[data-slot='pane-tab']::after{display:none!important;}
[data-slot='pane-tab'][data-active='true']{background:var(--cs-switch-thumb)!important;color:var(--cs-ink)!important;}
[data-slot='pane-tab'] span[class~='uppercase']{font-size:13px!important;}
> [role='tablist']{order:1;margin-left:auto!important;margin-right:8px!important;}}
[data-tree-group]{[data-zone-tabstrip='grp-sessions'] [role='tab'][data-slot='pane-tab']{justify-content:center!important;width:var(--cs-app-switch-segment-width)!important;min-width:var(--cs-app-switch-segment-width)!important;max-width:var(--cs-app-switch-segment-width)!important;padding:0!important;}
[data-zone-tabstrip='grp-sessions'] [role='tab'][data-slot='pane-tab'] > *{display:none!important;}
[data-zone-tabstrip='grp-sessions'] [role='tab'][data-slot='pane-tab'][data-tree-tab]::after{content:''!important;display:block!important;position:static!important;width:16px!important;height:16px!important;background:currentColor!important;-webkit-mask:var(--cs-switch-icon) center / 16px 16px no-repeat!important;mask:var(--cs-switch-icon) center / 16px 16px no-repeat!important;}}
[data-zone-tabstrip='grp-sessions']{[role='tab'][data-tree-tab='sessions']{order:1;--cs-switch-icon: ${SESSIONS_SWITCH_ICON};}
[role='tab']:not([data-tree-tab='sessions']){order:2;--cs-switch-icon: ${BOTS_SWITCH_ICON};}}
[data-zone-tabstrip],[data-zone-tabstrip] [role='tab'],[data-zone-tabstrip] [role='tab'] :not(button,button *){cursor:default!important;}
[data-zone-tabstrip] [role='tab'] button{cursor:pointer!important;}
[data-zone-tabstrip='grp-sessions'] [role='tab'],[data-zone-tabstrip='grp-sessions'] [role='tab'] *,[data-claude-sidebar-history] > button:not(:disabled){cursor:pointer!important;}
[data-claude-sidebar-history]{display:flex;order:0;align-items:center;gap:var(--cs-bar-gap);margin-left:2px;-webkit-app-region:no-drag;}
[data-claude-sidebar-history]{> button{display:grid;place-items:center;width:var(--cs-bar-button-size);height:var(--cs-bar-button-size);padding:0;border:0;border-radius:var(--cs-bar-button-radius);background:transparent;color:var(--cs-rail-ink,var(--cs-ink-2,currentColor));}
> button:hover:not(:disabled){background:var(--cs-rail-hover,var(--ui-row-hover-background));color:var(--cs-ink,currentColor);}
> button:disabled{pointer-events:none;}
> button:disabled > svg{opacity:0.5;}}}
${$T}{[data-claude-sidebar-history] svg{width:var(--cs-bar-icon-size);height:var(--cs-bar-icon-size);}
:is([data-claude-sidebar-toggle],[data-claude-sidebar-history]){opacity:.7;transition:opacity 120ms cubic-bezier(.32,.72,0,1);}}
${$T}[data-claude-sidebar-hovered] :is([data-claude-sidebar-toggle],[data-claude-sidebar-history]),${$T} [data-claude-sidebar-toggle]:is(:hover,:focus-visible),${$T} [data-claude-sidebar-history]:is(:hover,:has(:focus-visible)){opacity:1;}
@media (hover:none){${$T} :is([data-claude-sidebar-toggle],[data-claude-sidebar-history]){opacity:1;}}
${$T}{[data-titlebar-cluster='left']{button:has(i.codicon-layout-sidebar-left){color:var(--cs-rail-ink,var(--cs-ink-2))!important;}
button:has(i.codicon-layout-sidebar-left):hover{background:var(--cs-rail-hover,var(--ui-row-hover-background))!important;color:var(--cs-ink)!important;}}}
${$T}[data-claude-sidebar-folded]:not([data-claude-sidebar-peek]) [data-claude-sidebar-shell]{flex:0 0 0px!important;min-width:0!important;width:0!important;overflow:hidden!important;}
${$T}{:is([data-narrow-overlay='sessions'],[data-narrow-overlay][data-claude-has~="sessions-overlay"]){width:min(var(--cs-rail-width,288px),85vw)!important;}
:is([data-narrow-overlay='sessions'],[data-narrow-overlay][data-claude-has~="sessions-overlay"]){> :has(> [role='tablist'] > [data-narrow-overlay-tab]){display:flex!important;align-items:center!important;height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;padding-left:49px!important;border:0!important;background:transparent!important;}
[role='tablist']:has(> [data-narrow-overlay-tab]){flex:0 0 auto!important;order:1;gap:0;box-sizing:border-box;width:var(--cs-app-switch-width);height:var(--cs-bar-button-size);margin-left:auto!important;margin-right:8px!important;padding:var(--cs-app-switch-padding);overflow:visible!important;border-radius:var(--cs-app-switch-radius);background:var(--cs-switch-track);}
[data-narrow-overlay-tab]{justify-content:center!important;width:var(--cs-app-switch-segment-width)!important;min-width:var(--cs-app-switch-segment-width)!important;max-width:var(--cs-app-switch-segment-width)!important;height:var(--cs-app-switch-segment-height)!important;padding:0!important;border:0!important;border-radius:var(--cs-app-switch-segment-radius)!important;background:transparent!important;box-shadow:none!important;color:var(--cs-ink-3)!important;cursor:pointer!important;}
[data-narrow-overlay-tab][data-active='true']{background:var(--cs-switch-thumb)!important;color:var(--cs-ink)!important;}
[data-narrow-overlay-tab] > *{display:none!important;}
[data-narrow-overlay-tab]::before{display:none!important;}
[data-narrow-overlay-tab]::after{content:''!important;display:block!important;position:static!important;width:16px!important;height:16px!important;border:0!important;background:currentColor!important;-webkit-mask:var(--cs-switch-icon) center / 16px 16px no-repeat!important;mask:var(--cs-switch-icon) center / 16px 16px no-repeat!important;}
[data-narrow-overlay-tab='sessions']{order:1;--cs-switch-icon: ${SESSIONS_SWITCH_ICON};}
[data-narrow-overlay-tab]:not([data-narrow-overlay-tab='sessions']){order:2;--cs-switch-icon: ${BOTS_SWITCH_ICON};}}}
${$T}[data-claude-sidebar-peek] [data-claude-sidebar-shell]{position:fixed!important;top:0;bottom:0;left:0;z-index:60;flex:none!important;width:var(--cs-rail-width,288px)!important;border-right:.5px solid var(--cs-edge-soft,var(--ui-stroke-quaternary));background:var(--cs-menu-bg,var(--cs-rail,var(--ui-sidebar-surface-background)));box-shadow:var(--cs-peek-lift,var(--shadow-nous));animation:claude-sidebar-peek-fade 140ms ease,claude-sidebar-peek 180ms cubic-bezier(.32,.72,0,1);transition:opacity 140ms ease,transform 180ms cubic-bezier(.32,.72,0,1);}
${$T}[data-claude-sidebar-peek][data-claude-sidebar-peek-leaving] [data-claude-sidebar-shell]{opacity:0;transform:translateX(-4px);pointer-events:none;}
@media (prefers-reduced-motion:reduce){${$T}[data-claude-sidebar-peek] [data-claude-sidebar-shell]{animation:none;transition:none;}}
${$T}[data-claude-sidebar-peek] :is([data-slot='statusbar'] button[data-claude-backend-dock],[data-claude-update-dock]:not([hidden])){z-index:61!important;}
${$T}[data-claude-sidebar-flipped] [data-tree-group='grp-sessions'][data-window-top] > [data-panel-header]{height:calc(var(--cs-bar-height) * 2)!important;min-height:calc(var(--cs-bar-height) * 2)!important;}
${$T}[data-claude-sidebar-flipped] [data-tree-group='grp-sessions'][data-window-top] > [data-panel-header] [data-zone-tabstrip='grp-sessions']{position:absolute!important;top:var(--cs-bar-height)!important;bottom:auto!important;left:0!important;right:0!important;}
@keyframes claude-sidebar-peek{from{transform:translateX(-4px);}}
@keyframes claude-sidebar-peek-fade{from{opacity:0;}}
${$T}{[data-tree-group]:not([data-tree-group='grp-sessions']){[data-zone-tabstrip='grp-main'] [role='tab'],[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']){--tab-bg: transparent;--tab-face: transparent;background:transparent!important;color:var(--cs-ink-3)!important;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']){color:var(--cs-ink)!important;}}
[data-tree-group]{[data-zone-tabstrip='grp-main'] [role='tab'] > .pane-tab-content > :is(span,button) > span.truncate{font-size:14px!important;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) > .pane-tab-content > :is(span,button) > span.truncate{font-weight:450!important;letter-spacing:normal!important;color:var(--cs-ink)!important;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']){max-width:min(640px,100%)!important;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) > span[data-claude-has~="tab-close"]{display:none!important;}
[data-zone-tabstrip='grp-main'] [role='tab']:not([aria-selected='true'],[data-active='true']){display:none!important;}}}
[data-claude-title-chevron]{display:none;}
${$T}{[data-tree-group]{[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) [data-claude-title-chevron]{display:inline-grid;place-items:center;flex:none;width:var(--cs-bar-button-size);height:var(--cs-bar-button-size);margin-left:0;padding:0;border:0;border-radius:var(--cs-bar-button-radius);background:transparent;color:var(--cs-rail-ink,var(--cs-ink-2));cursor:pointer;-webkit-app-region:no-drag;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) [data-claude-title-chevron] > .codicon{font-size:12px;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) [data-claude-title-chevron]:is(:hover,[aria-expanded='true']){background:var(--cs-quiet-hover,var(--cs-profile-hover));}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) span.truncate[data-claude-title-rename]{margin:0 -12px;padding:0 12px;border-radius:var(--cs-bar-button-radius);line-height:var(--cs-bar-button-size);cursor:text!important;}
[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) span.truncate[data-claude-title-rename]:hover{background:var(--cs-quiet-hover);}}
[role='tab'][data-claude-title-editing] :is(span.truncate[data-claude-title-rename],[data-claude-title-chevron]){visibility:hidden;}}
[data-claude-title-edit]{display:none;}
${$T} [data-claude-title-edit]{display:block;position:fixed;z-index:60;box-sizing:content-box;min-width:1ch;margin:0;padding:0;border:0;border-radius:3px;outline:1.5px solid var(--cs-menu-check,var(--theme-primary,Highlight));outline-offset:1px;background:transparent;color:var(--cs-ink);field-sizing:content;-webkit-app-region:no-drag;}
html[data-claude-title-proxy] [data-radix-popper-content-wrapper]:has([role='menu']),html[data-claude-title-proxy] :is([data-slot='dialog-content'],[data-slot='dialog-overlay']){opacity:0!important;}
${$T}{[data-tree-group]:not([data-claude-has~="slot-message"]) [data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) [data-claude-title-chevron]{display:none;}
[data-claude-title-menu]{min-width:128px;padding:var(--cs-menu-padding)!important;border:0!important;border-radius:var(--cs-menu-radius)!important;background:var(--cs-tone-202020)!important;box-shadow:inset 0 0 0 1px var(--cs-card-edge,var(--cs-tone-2b2b2b)),var(--cs-pop-shadow)!important;font-size:14px!important;> [role^='menuitem']{min-height:var(--cs-menu-item-height);padding:var(--cs-menu-item-padding)!important;border-radius:var(--cs-menu-item-radius)!important;font-size:14px!important;}
> [role^='menuitem']:not([data-variant='destructive']){color:var(--cs-ink)!important;}
> [role^='menuitem']:is([data-highlighted],:hover){background:var(--cs-menu-highlight)!important;}
> [role^='menuitem']{white-space:nowrap;}
> [role^='menuitem'] > :is(svg,.codicon):first-child{display:none!important;}
> [role='menuitem'][data-variant='destructive']{color:var(--cs-tone-ec7e7e)!important;}
> [data-claude-title-menu-hidden]{display:none!important;}}
[data-tree-group]:not([data-claude-has~="slot-message"]) [data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'],[data-active='true']) > .pane-tab-content > :is(span,button) > span.truncate{font-weight:400!important;color:var(--cs-ink-3)!important;}
[data-tree-group] [data-zone-tabstrip='grp-main'] > [role='tablist']{padding-left:12px;}
[data-tree-group='grp-main'] > div:has(> [data-zone-tabstrip='grp-main']),[data-tree-group] [data-zone-tabstrip='grp-main']{height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;background:var(--cs-canvas)!important;border-bottom:0!important;box-shadow:none!important;}
[data-tree-group]{[data-zone-tabstrip='grp-main'] [role='tab'] > .pane-tab-content > span.ml-2:first-child:not([data-claude-has~="tab-busy"]),[data-zone-tabstrip='grp-main'] button[aria-label='New session tab']{display:none!important;}
[data-zone-tabstrip='grp-sessions'] [role='tab'] > .pane-tab-content > :is(span,button) > span.truncate{font-size:13px!important;}
[data-zone-tabstrip='grp-sessions'] [role='tab']{height:var(--cs-app-switch-segment-height)!important;min-height:var(--cs-app-switch-segment-height)!important;}}
[data-slot='composer-dock']:not([data-popped-out]) [data-slot='composer-fade'],[data-slot='composer-dock']:not([data-popped-out]) [data-slot='composer-surface']{opacity:1!important;}
[data-slot='composer-dock']:not([data-popped-out]){--composer-shell-pad-block-end: 7px;background:var(--cs-canvas);}
[data-slot='composer-dock']:not([data-popped-out])::before{content:'';position:absolute;inset:-32px 0 100% 0;background:linear-gradient(to bottom,transparent,var(--cs-canvas));pointer-events:none;}
[data-claude-ascii-host]{[data-slot='composer-dock']:not([data-popped-out]){background:transparent;}
[data-slot='composer-dock']:not([data-popped-out])::before{content:none;}
[data-slot='composer-dock']:not([data-popped-out]){bottom:max(0px,min(45%,100% - 300px));}}}
${$H}{[data-claude-landing]{position:absolute;right:0;bottom:100%;left:0;box-sizing:border-box;display:flex;flex-direction:row;align-items:center;gap:6px;width:min(768px,100%);margin:0 auto;padding:12px 0 24px;pointer-events:none;}
[data-claude-landing] h1{margin:0;font:inherit;font-size:22px;line-height:28px;font-weight:400;letter-spacing:normal;text-transform:none;color:var(--cs-ink);}
[data-claude-landing-spark]{flex:none;width:22px;height:22px;transform:translateY(1px);fill:none;stroke:#D97757;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;animation:claude-landing-pulse 0.42s cubic-bezier(0.165,0.84,0.44,1) both;}
img[data-claude-landing-spark]{object-fit:contain;}
img[data-claude-landing-pet]{width:auto;height:28px;transform:none;image-rendering:pixelated;}
[data-claude-name-dialog]{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;background:var(--cs-backdrop,rgb(0 0 0 / 50%));}
[data-claude-name-dialog]{> form{box-sizing:border-box;width:min(400px,calc(100vw - 32px));padding:18px 20px 16px;border:0;border-radius:10px;background:var(--cs-card,var(--ui-editor-surface-background,#fff));color:var(--cs-ink,var(--ui-text-primary,#171717));box-shadow:var(--cs-overlay-edge,inset 0 0 0 1px var(--cs-menu-edge)),0 4px 8px rgb(11 11 11 / 8%),0 12px 28px -2px var(--cs-overlay-shadow,rgb(0 0 0 / 24%));font-size:13px;}
h2{margin:0 0 4px;font-size:14px;font-weight:500;line-height:18px;}
p{margin:0 0 12px;color:var(--cs-ink-2,var(--ui-text-secondary,#666));}
input{box-sizing:border-box;width:100%;height:34px;padding:0 10px;border:1px solid var(--cs-edge,rgb(128 128 128 / 0.3));border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:14px;outline:none;}
input:focus{border-color:var(--cs-accent,#2A74CD);}
form > div{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;}
button{height:30px;padding:0 12px;border:1px solid var(--cs-edge,rgb(128 128 128 / 0.3));border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer;}
button[data-primary]{border-color:transparent;background:var(--cs-tone-ffffff,#FFFFFF);color:var(--cs-tone-141413,#141413);font-weight:500;}}
@media (prefers-reduced-motion:no-preference){[data-claude-name-dialog] > form{animation:claude-pop-in 200ms cubic-bezier(.165,.84,.44,1) both;}}}
@keyframes claude-landing-pulse{0%{scale:1;}
35%{scale:1.05;}
100%{scale:1;}}
@media (prefers-reduced-motion:reduce){${$H} [data-claude-landing-spark]{animation:none;}}
html:not([data-claude-chat-look='true']) [data-claude-landing],[data-slot='composer-dock'][data-popped-out] > [data-claude-landing]{display:none!important;}
${$H}{[data-claude-ascii-host] [data-slot='aui_intro'] > div{visibility:hidden;}
[data-slot='skeleton']{position:relative;overflow:hidden;background:color-mix(in srgb,var(--cs-ink) 7.5%,transparent)!important;animation:none!important;--cs-skeleton-sheen: color-mix(in srgb, var(--cs-ink) 7.5%, transparent);}}
${$H}[data-hermes-mode='light'] [data-slot='skeleton']{background:color-mix(in srgb,var(--cs-ink) 5%,transparent)!important;--cs-skeleton-sheen: color-mix(in srgb, var(--cs-ink) 5%, transparent);}
${$H}{[data-slot='skeleton']:not([class*='rounded-lg']){border-radius:4px!important;}
[data-slot='skeleton']::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--cs-skeleton-sheen),transparent);translate:-100% 0;animation:claude-skeleton-shimmer 2s linear infinite;pointer-events:none;}}
@keyframes claude-skeleton-shimmer{from{translate:-100% 0;}
to{translate:100% 0;}}
${$H} [data-tour='sessions-sidebar'] [data-slot='skeleton']{animation:claude-placeholder-reveal 0.15s ease-out 0.5s backwards!important;}
@keyframes claude-placeholder-reveal{from{opacity:0;}}
@media (prefers-reduced-motion:reduce){${$H} [data-slot='skeleton']::after{display:none;}}
${$T} [data-radix-popper-content-wrapper]:not([data-claude-has~="popper-layer"]){z-index:70!important;}
[data-claude-context-ring]{display:none;}
${$T}{[data-claude-context-ring]{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;margin-left:2px;padding:0;border:0;border-radius:8px;background:transparent;cursor:pointer;}
[data-claude-context-ring]:hover{background:var(--cs-quiet-hover);}
[data-claude-context-ring][data-empty]{display:none;}
[data-slot='statusbar']{height:0!important;min-height:0!important;padding:0!important;border:0!important;overflow:clip!important;visibility:hidden;button[data-claude-docked]{visibility:visible;}
button[data-claude-backend-dock]{visibility:visible;position:fixed!important;z-index:5;top:var(--cs-dock-top)!important;left:var(--cs-dock-left)!important;width:var(--cs-bar-button-size)!important;height:var(--cs-bar-button-size)!important;padding:0!important;justify-content:center!important;border-radius:var(--cs-bar-button-radius)!important;transform:translateY(-50%);background:transparent;}
button[data-claude-backend-dock] > :not(:first-child){display:none!important;}
button[data-claude-backend-dock]:not([class*='amber'],[class*='destructive']):has(> svg.tabler-icon-activity){color:var(--cs-good,var(--ui-text-secondary))!important;}
button[data-claude-backend-dock]:is(:hover,[data-state='open']){background:var(--cs-profile-hover)!important;}
button[data-claude-backend-dock] > :first-child{width:14px!important;height:14px!important;}}}
${$H}{[data-claude-backend-state]{display:flex;align-items:center;gap:6px;font-weight:500;}
[data-claude-backend-state] > span{display:inline-block;width:6px;height:6px;border-radius:9999px;background:currentColor;}}
${$T}[data-claude-update-shown] [data-slot='sidebar-content']{margin-bottom:40px;}
${$T}[data-claude-update-shown='2'] [data-slot='sidebar-content']{margin-bottom:72px;}
${$T}[data-claude-update-shown='3'] [data-slot='sidebar-content']{margin-bottom:104px;}
[data-claude-update-dock]{display:none;}
${$T}{[data-claude-update-dock]:not([hidden]){position:fixed;z-index:5;display:flex;box-sizing:border-box;align-items:center;gap:4px;height:28px;padding:0 8px 0 6px;border:0;border-radius:6px;outline:none;transform:translateY(-50%);background:var(--cs-profile-hover);color:var(--cs-ink);font-size:13px;line-height:20px;font-weight:500;text-align:left;cursor:pointer;}
[data-claude-update-dock]:is(:hover,:active){background:var(--cs-rail-active,var(--cs-profile-hover));}
[data-claude-update-dock]:focus-visible{box-shadow:inset 0 0 0 1px var(--cs-rail),0 0 0 1px var(--ui-accent),0 0 6px 1px color-mix(in srgb,var(--ui-accent) 60%,transparent);}
[data-claude-update-dock]{> span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
> svg{order:1;width:12px;height:12px;flex:0 0 12px;margin-inline-start:auto;color:var(--cs-ink-3);}}
[data-claude-update-dock]:hover > svg{color:var(--cs-ink-2);}
[data-claude-update-dock='skin']:not([hidden]){display:block;padding:0;background:none;cursor:default;}
[data-claude-update-dock][data-busy] > svg{animation:claude-update-dock-busy 900ms ease-in-out infinite;}}
@keyframes claude-update-dock-busy{50%{transform:translateY(2px);opacity:.55;}}
[data-claude-context-pop]{display:none;}
${$T}{:is([data-claude-context-pop],[data-claude-usage-extra]){[data-claude-usage-row]{display:flex;justify-content:space-between;gap:16px;font-size:13px;line-height:1.6;color:var(--cs-ink-2,var(--ui-text-secondary));}
[data-claude-usage-row] > span:last-child{color:var(--cs-ink,var(--ui-text-primary));font-variant-numeric:tabular-nums;}}
[data-claude-usage-extra]{display:grid;gap:2px;margin:2px 14px 10px;padding-top:8px;border-top:1px solid var(--cs-edge-soft,var(--ui-stroke-quaternary));}
[data-claude-context-pop]{position:fixed;z-index:70;display:grid;gap:8px;box-sizing:border-box;width:360px;max-width:calc(100vw - 32px);padding:6px 0;border:1px solid color-mix(in srgb,var(--cs-ink) 10%,transparent);border-radius:10px;background:var(--cs-tone-202020);color:var(--cs-ink);font-size:13px;line-height:19px;box-shadow:var(--cs-pop-shadow);}
[data-claude-context-pop-head]{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0;padding:0 12px;font-variant-numeric:tabular-nums;}
[data-claude-context-pop-head] > span:last-child:not(:first-child){overflow:hidden;font-size:12px;color:var(--cs-ink-2);text-overflow:ellipsis;white-space:nowrap;}
[data-claude-context-pop-bar]{height:4px;margin:0 12px;overflow:hidden;border-radius:999px;background:color-mix(in srgb,var(--cs-ink) 5%,transparent);}
[data-claude-context-pop-bar] > div{height:100%;background:#4A90E2;}
[data-claude-context-pop-bar][data-level='warning'] > div{background:#E0AF68;}
[data-claude-context-pop-bar][data-level='danger'] > div{background:var(--cs-tone-ec7e7e,#EC7E7E);}
&[data-claude-details-open]:not([data-claude-panel-frame]) [data-tree-group='grp-main']:not(#claude-details-room){box-sizing:border-box!important;padding-right:320px!important;background-image:linear-gradient(to left,var(--cs-canvas) 320px,transparent 320px)!important;}
[data-claude-details]{position:fixed;top:calc(var(--cs-bar-height,45px) - 1px);right:var(--cs-details-right,0px);bottom:0;z-index:25;box-sizing:border-box;width:320px;overflow-y:auto;padding:4px 16px 16px;border-left:1px solid var(--cs-edge);border-top:1px solid var(--cs-edge);background:var(--cs-canvas);color:var(--cs-ink);font-size:13px;line-height:18px;}
&[data-claude-panel-frame] [data-claude-details]{top:calc(var(--cs-bar-height,45px) + 6px);right:calc(var(--cs-details-right,0px) + 12px);bottom:auto;z-index:40;width:360px;max-height:calc(100vh - var(--cs-bar-height,45px) - 120px);border:1px solid var(--cs-edge);border-radius:12px;background:var(--cs-canvas);box-shadow:var(--cs-pop-shadow);}
[data-claude-details-section]{padding:12px 0;& + &{border-top:1px solid var(--cs-edge);}}
[data-claude-details-title]{margin-bottom:6px;font-weight:500;}
[data-claude-details-row]{display:flex;width:100%;min-height:32px;align-items:center;gap:10px;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;> svg{flex:none;width:16px;height:16px;color:var(--cs-ink-2);}}
button[data-claude-details-row]{cursor:pointer;}
[data-claude-details-text]{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
[data-claude-details-note]{color:var(--cs-ink-3);}
[data-claude-details-end]{flex:none;color:var(--cs-ink-3);font-variant-numeric:tabular-nums;&[data-tone='warn']{color:#E0AF68;}
&[data-tone='danger']{color:var(--cs-tone-ec7e7e,#EC7E7E);}}
[data-claude-details-badge]{display:grid;flex:none;width:16px;height:16px;place-items:center;border-radius:4px;background:color-mix(in srgb,var(--cs-ink) 8%,transparent);color:var(--cs-ink-2);font-size:10px;font-weight:600;}
[data-claude-details-usage]{display:flex;justify-content:space-between;margin:2px 0 8px;> :last-child{color:var(--cs-ink-3);font-variant-numeric:tabular-nums;}}
[data-claude-details] [data-claude-context-pop-bar]{display:flex;height:6px;margin:0 0 10px;> span{height:100%;min-width:1px;}}
[data-claude-details-category]{display:grid;grid-template-columns:10px minmax(0,1fr) auto;&:has(> :nth-child(4)){grid-template-columns:10px minmax(0,1fr) auto 48px;}
min-height:24px;align-items:center;gap:10px;color:var(--cs-ink-2);> :nth-child(n + 3){text-align:right;font-variant-numeric:tabular-nums;}
> :last-child{color:var(--cs-ink);}}
[data-claude-details-swatch]{width:10px;height:10px;border-radius:2px;&[data-free]{background:color-mix(in srgb,var(--cs-ink) 12%,transparent);}}
[data-claude-details-more]{min-height:28px;color:var(--cs-ink-3);}
[data-claude-context-pop-extra]{display:grid;gap:2px;padding:8px 12px 0;border-top:1px solid color-mix(in srgb,var(--cs-ink) 10%,transparent);}
[data-claude-context-source]{position:fixed!important;z-index:0;width:24px!important;height:24px!important;padding:0!important;overflow:hidden;opacity:0;pointer-events:none;}
[data-claude-context-ring]{svg{width:14px;height:14px;transform:rotate(-90deg);}
circle{fill:none;stroke-width:2;}
[data-part='track']{stroke:color-mix(in srgb,var(--cs-ink) 20%,transparent);}
[data-part='fill']{stroke:#4A90E2;stroke-linecap:round;}}
[data-claude-context-ring][data-level='warning'] [data-part='fill']{stroke:#E0AF68;}
[data-claude-context-ring][data-level='danger'] [data-part='fill']{stroke:var(--cs-tone-ec7e7e,#EC7E7E);}
[data-slot='composer-root']{button[data-tour='model-pill']:has(> span) > svg,button[data-testid='reasoning-pill'][data-claude-effort] > svg{display:none!important;}
button[data-testid='reasoning-pill'][data-claude-effort] > span{display:none!important;}
button[data-testid='reasoning-pill'][data-claude-effort]::after{content:attr(data-claude-effort);font-size:13px;line-height:20px;}
button[data-tour='model-pill'],button[data-testid='reasoning-pill'][data-claude-model-paired]{height:24px!important;border:1px solid transparent!important;border-radius:8px!important;background:transparent!important;}
button[data-tour='model-pill']:has(+ [data-claude-model-paired]){position:relative;padding:0 3px 0 6px!important;border-right:0!important;border-radius:8px 0 0 8px!important;}
button[data-testid='reasoning-pill'][data-claude-model-paired]{position:relative;margin-left:calc(-1 * var(--composer-control-gap,4px))!important;padding:0 6px 0 3px!important;border-left:0!important;border-radius:0 8px 8px 0!important;}
button[data-tour='model-pill']:focus-visible:has(+ [data-claude-model-paired]),button[data-testid='reasoning-pill'][data-claude-model-paired]:focus-visible{box-shadow:none!important;}
div:has(> button[data-tour='model-pill']:focus-visible,> [data-claude-model-paired]:focus-visible) > button[data-tour='model-pill']:has(+ [data-claude-model-paired])::before,div:has(> button[data-tour='model-pill']:focus-visible,> [data-claude-model-paired]:focus-visible) > button[data-testid='reasoning-pill'][data-claude-model-paired]::before{content:'';position:absolute;inset:-1px;border:1px solid var(--cs-accent,var(--dt-ring,currentColor));box-shadow:inset 0 0 0 1px var(--cs-canvas,Canvas),0 0 6px 1px var(--cs-focus-glow,transparent);pointer-events:none;}
div:has(> button[data-tour='model-pill']:focus-visible,> [data-claude-model-paired]:focus-visible) > button[data-tour='model-pill']:has(+ [data-claude-model-paired])::before{border-right-width:0;border-radius:9px 0 0 9px;clip-path:inset(-8px 0 -8px -8px);}
div:has(> button[data-tour='model-pill']:focus-visible,> [data-claude-model-paired]:focus-visible) > button[data-testid='reasoning-pill'][data-claude-model-paired]::before{border-left-width:0;border-radius:0 9px 9px 0;clip-path:inset(-8px -8px -8px 0);}
div[data-claude-has~="child-button-tour-model-pill-claude-model-paired"]:has(> button[data-tour='model-pill']:hover) > :is(button[data-tour='model-pill'],[data-claude-model-paired]),div[data-claude-has~="child-button-tour-model-pill-claude-model-paired"]:has(> [data-claude-model-paired]:hover) > :is(button[data-tour='model-pill'],[data-claude-model-paired]),div[data-claude-has~="child-model-pair-expanded"] > :is(button[data-tour='model-pill'],[data-claude-model-paired]){border-color:transparent!important;background:var(--cs-quiet-hover)!important;}}}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu]){min-width:180px!important;width:auto!important;padding:var(--cs-menu-padding)!important;border:1px solid color-mix(in srgb,var(--cs-ink) 10%,transparent)!important;border-radius:var(--cs-menu-radius)!important;background:var(--cs-tone-202020)!important;box-shadow:var(--cs-pop-shadow)!important;font-size:14px!important;}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu])[data-state='open']{animation:claude-menu-in 120ms cubic-bezier(.32,.72,0,1)!important;}
@keyframes claude-menu-in{from{opacity:0;scale:.98;}}
@media (prefers-reduced-motion:reduce){:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu])[data-state='open']{animation:none!important;}}
${$T} [data-claude-model-menu] > [data-slot='dropdown-menu-search'],${$T} [data-claude-model-menu] > [data-slot='dropdown-menu-search'] + [role='separator'],${$T} [data-claude-model-menu] [role='group'] > [data-slot='dropdown-menu-label'],${$T} [data-claude-model-menu] [role='menuitem'] > button[data-slot='tooltip-trigger'],${$T} [data-claude-model-menu] [role='menuitem'] > [data-slot='badge'],${$T} [data-claude-model-menu] [data-slot='dropdown-menu-sub-trigger'] > .codicon-chevron-right{display:none!important;}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu]) [role^='menuitem']{min-height:var(--cs-menu-item-height);gap:8px;padding:var(--cs-menu-item-padding)!important;border-radius:var(--cs-menu-item-radius)!important;font-size:14px!important;line-height:20px!important;color:var(--cs-ink)!important;}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu]) [role^='menuitem'][data-kb-active]:not([data-highlighted],:hover,:focus){background:transparent!important;}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu]) [role^='menuitem']:is([data-highlighted],:hover,:focus){background:var(--cs-tone-313130)!important;}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu]) .codicon-check{display:inline-grid!important;place-items:center;flex:none;width:16px;height:16px;margin-left:auto;margin-right:-4px;font-size:16px!important;color:var(--cs-menu-check,#2972CA)!important;-webkit-text-stroke:.4px currentColor;}
${$T}{[data-claude-model-menu]{[data-claude-model-key]:not(:has(.codicon-check))::after{content:attr(data-claude-model-key);flex:none;box-sizing:border-box;min-width:16px;margin-left:auto;margin-right:-4px;padding-left:0;font-size:12px;text-align:center;color:var(--cs-ink-3);}
[role='group'] > [data-slot='dropdown-menu-item']{min-height:24px;padding-top:6px!important;font-size:12px!important;color:var(--cs-ink-3)!important;}
[role='group'] > [data-slot='dropdown-menu-item'] > span{text-transform:none!important;letter-spacing:normal!important;font-size:12px!important;font-weight:500!important;}
> [role='menuitem'] > .codicon:first-child{display:none!important;}}
[data-claude-model-menu]{position:relative;overflow:visible!important;[role='group']:not(:has(> [data-slot='dropdown-menu-label'])),> [role='menuitem']:not([data-claude-effort-row],[data-claude-more-row]),> [role='separator']:not([data-claude-effort-rule],[data-claude-more-rule-top]){display:none!important;}
[data-claude-more-row]{display:flex;align-items:center;gap:8px;cursor:default;outline:none;}
[data-claude-more-row] > .codicon{margin-left:auto;font-size:14px;color:var(--cs-ink-3);}}
[data-claude-model-menu][data-claude-more-open] [data-claude-more-row]{background:var(--cs-tone-313130)!important;}
[data-claude-model-menu] [data-claude-more-panel]{display:none;position:absolute;left:calc(100% + 4px);min-width:180px;overflow:hidden;padding:var(--cs-menu-padding);border:1px solid color-mix(in srgb,var(--cs-ink) 10%,transparent);border-radius:var(--cs-menu-radius);background:var(--cs-tone-202020);box-shadow:var(--cs-pop-shadow);}
[data-claude-model-menu][data-claude-more-open] [data-claude-more-panel]{display:flex;flex-direction:column;}
[data-claude-model-menu]{[data-claude-more-list]{flex:1 1 auto;min-height:0;overflow-y:auto;}
[data-claude-more-list][data-more-below]{mask-image:linear-gradient(to bottom,#000 calc(100% - 20px),transparent);}
[data-claude-more-foot]{flex:none;}
[data-claude-star]{display:inline-grid;place-items:center;flex:none;width:18px;height:18px;margin:0 2px 0 -4px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--cs-ink-3);cursor:pointer;opacity:.55;}
[data-claude-star] .codicon{font-size:12px;}
[data-claude-more-item]:hover [data-claude-star],[data-claude-star]:focus-visible{opacity:1;}
[data-claude-star][aria-pressed='true']{color:#E0AF68;opacity:1;}
[role='group'] > [data-slot='dropdown-menu-sub-trigger']:hover > button[data-slot='tooltip-trigger']{display:inline-grid!important;order:9;margin-left:6px;color:#E0AF68;}
[data-claude-more-panel] [data-claude-more-item]{display:flex;align-items:center;gap:8px;white-space:nowrap;cursor:default;outline:none;}
[data-claude-more-panel] [data-claude-more-label]{display:flex;align-items:center;gap:6px;min-height:26px;padding:4px 8px;border-radius:6px;font-size:12px;font-weight:600;color:var(--cs-ink-3);cursor:pointer;}
[data-claude-more-panel] [data-claude-more-label]:hover{background:var(--cs-tone-313130);color:var(--cs-ink);}
[data-claude-more-panel] [data-claude-more-label] > .codicon{margin-left:auto;font-size:12px;}
[data-claude-more-panel] [data-claude-more-label]:not(:first-child){position:relative;margin-top:9px;}
[data-claude-more-panel] [data-claude-more-label]:not(:first-child)::before{content:'';position:absolute;top:-5px;left:0;right:0;height:1px;background:var(--cs-tone-333332);}
[data-claude-more-panel] [data-claude-more-label]:not([data-collapsed]){color:var(--cs-ink-2);}
[data-claude-more-panel] [data-claude-more-rule]{height:1px;margin:4px 0;background:var(--cs-tone-333332)!important;}}
[data-claude-model-menu][data-claude-effort-open]{[data-slot='dropdown-menu-sub-trigger'][aria-expanded='true']{background:transparent!important;}
[data-claude-effort-row]{background:var(--cs-tone-313130)!important;}}
[data-claude-model-menu]{[data-claude-effort-row]{display:flex;align-items:center;gap:8px;cursor:default;outline:none;}
[data-claude-effort-row] > [data-claude-effort-value]{margin-left:auto;color:var(--cs-ink-3);}
[data-claude-effort-row] > .codicon{font-size:14px;color:var(--cs-ink-3);}}}
:is(${$T} [data-claude-model-menu],${$T} [data-claude-effort-menu]) [data-slot='dropdown-menu-label']{font-size:12px!important;font-weight:500!important;letter-spacing:normal!important;text-transform:none!important;color:var(--cs-ink-3)!important;}
${$T} [data-slot='composer-surface'] button[aria-label='Start voice conversation']{background:transparent!important;color:var(--cs-ink-2)!important;box-shadow:none!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] > [data-tree-group] > [data-panel-header],${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [data-zone-tabstrip]{height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [data-zone-tabstrip]{box-sizing:border-box!important;padding:var(--cs-bar-padding-top) 0 var(--cs-bar-padding-bottom) 4px!important;gap:var(--cs-bar-gap)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [data-zone-tabstrip] > [role='tablist']{gap:4px!important;min-width:0!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab){--tab-bg: transparent;--tab-face: transparent;flex:1 1 0%!important;max-width:max-content!important;height:24px!important;min-height:24px!important;padding:0 4px 0 0!important;border:0!important;border-radius:6px!important;background:transparent!important;color:var(--cs-ink-2)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab)[aria-selected='true']{--tab-bg: var(--cs-file-tab);--tab-face: var(--cs-file-tab);background:var(--cs-file-tab)!important;color:var(--cs-ink)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab):not([aria-selected='true']):hover{background:color-mix(in srgb,var(--cs-file-tab) 55%,transparent)!important;box-shadow:none!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > .pane-tab-content{flex:1 1 auto!important;min-width:0!important;padding-inline-end:0!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > .pane-tab-content > span:first-child{margin:0 0 0 8px!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > .pane-tab-content > span:last-child{padding:0 4px 0 7px!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) span.truncate{font-size:13px!important;font-weight:400!important;letter-spacing:normal!important;text-overflow:clip!important;}
${$T} [role='tab'][data-tree-tab^='preview-tile:file:'][data-claude-preview-tab] span.truncate{font-style:italic;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > span:last-child[data-claude-has~="tab-close"]{position:static!important;inset:auto!important;flex:none!important;align-items:center!important;opacity:1!important;pointer-events:auto!important;z-index:1;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > span:last-child > button[aria-label='Close']{width:16px!important;height:16px!important;border-radius:4px!important;background:transparent!important;color:var(--cs-ink-3,currentColor)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > span:last-child > button[aria-label='Close']:hover{background:color-mix(in srgb,var(--cs-ink,currentColor) 12%,transparent)!important;color:var(--cs-ink)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab) > span:last-child > button[aria-label='Close'] .codicon{font-size:12px!important;}
${$T}{:where([data-project-tree] [role='treeitem'] > div[title]:not([aria-expanded]),[data-claude-tree-results] [title],[data-claude-tab-list] > [title],[data-claude-changes] [title],[data-claude-changes-search] [title],[role='tab'][data-tree-tab^='preview-tile:file:']){--cs-file-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='%2355555E' d='M4.5 1.5h4.8l3.7 3.7v8.3a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 13.5v-10.5A1.5 1.5 0 0 1 4.5 1.5z'/%3E%3Cpath fill='%238A8A93' d='M9.3 1.5v2.9c0 .4.3.8.8.8H13z'/%3E%3C/svg%3E");}
[title]:is([data-project-tree] [role='treeitem'] > div[title]:not([aria-expanded]),[data-claude-tree-results] [title],[data-claude-tab-list] > [title],[data-claude-changes] [title],[data-claude-changes-search] [title]):is([title$='.md' i],[title$='.mdx' i],[title$='.markdown' i]),[role='tab'][data-tree-tab^='preview-tile:file:']:is([data-tree-tab$='.md' i],[data-tree-tab$='.mdx' i],[data-tree-tab$='.markdown' i]){--cs-file-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='%23366244' d='M4.5 1.5h4.8l3.7 3.7v8.3a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 13.5v-10.5A1.5 1.5 0 0 1 4.5 1.5z'/%3E%3Cpath fill='%2357C46F' d='M9.3 1.5v2.9c0 .4.3.8.8.8H13z'/%3E%3Cpath stroke='%234FA865' stroke-width='1.2' stroke-linecap='round' d='M5.6 9.4h4.6M5.6 11.6h3'/%3E%3C/svg%3E");}
[title]:is([data-project-tree] [role='treeitem'] > div[title]:not([aria-expanded]),[data-claude-tree-results] [title],[data-claude-tab-list] > [title],[data-claude-changes] [title],[data-claude-changes-search] [title]):is([title$='.json' i],[title$='.jsonc' i],[title$='.json5' i]),[role='tab'][data-tree-tab^='preview-tile:file:']:is([data-tree-tab$='.json' i],[data-tree-tab$='.jsonc' i],[data-tree-tab$='.json5' i]){--cs-file-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23E29253' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5.6 2.5c-1.1 0-1.6.5-1.6 1.6v1.8c0 .9-.5 1.7-1.4 2.1.9.4 1.4 1.2 1.4 2.1v1.8c0 1.1.5 1.6 1.6 1.6M10.4 2.5c1.1 0 1.6.5 1.6 1.6v1.8c0 .9.5 1.7 1.4 2.1-.9.4-1.4 1.2-1.4 2.1v1.8c0 1.1-.5 1.6-1.6 1.6'/%3E%3C/svg%3E");}
[title]:is([data-project-tree] [role='treeitem'] > div[title]:not([aria-expanded]),[data-claude-tree-results] [title],[data-claude-tab-list] > [title],[data-claude-changes] [title],[data-claude-changes-search] [title]):is([title$='.gitignore'],[title$='.gitattributes'],[title$='.gitmodules'],[title$='.gitkeep']),[role='tab'][data-tree-tab^='preview-tile:file:']:is([data-tree-tab$='.gitignore'],[data-tree-tab$='.gitattributes'],[data-tree-tab$='.gitmodules'],[data-tree-tab$='.gitkeep']){--cs-file-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='%23D5512F' d='M7.1 1.4a1.3 1.3 0 0 1 1.8 0l5.7 5.7a1.3 1.3 0 0 1 0 1.8l-5.7 5.7a1.3 1.3 0 0 1-1.8 0L1.4 8.9a1.3 1.3 0 0 1 0-1.8z'/%3E%3Cpath fill='none' stroke='%231A1B26' stroke-width='1.1' stroke-linecap='round' d='M5.6 3.9 8.1 6.4v4.4M8.1 6.4l2.3 2.3'/%3E%3Ccircle cx='8.1' cy='6.4' r='.9' fill='%231A1B26'/%3E%3Ccircle cx='8.1' cy='10.8' r='.9' fill='%231A1B26'/%3E%3Ccircle cx='10.4' cy='8.7' r='.9' fill='%231A1B26'/%3E%3C/svg%3E");}
[data-project-tree] [role='treeitem'] > div[title]:not([aria-expanded]) > span:first-child .codicon::before,[role='tab'][data-tree-tab^='preview-tile:file:'] .tab-key-hint-icon .codicon::before,[data-claude-tree-results] [data-claude-result-icon]::before{content:''!important;display:block;width:12px;height:12px;background:var(--cs-file-icon) center / contain no-repeat;}
[role='tab'][data-tree-tab^='preview-tile:file:'] .tab-key-hint-icon .codicon{opacity:1!important;}
[data-project-tree]{[role='treeitem'] > div[aria-expanded] > span:first-child{color:var(--cs-ink-3,currentColor)!important;}
[role='treeitem'] > div[aria-expanded] > span:first-child .codicon{display:inline-block;transition:transform 60ms cubic-bezier(.165,.84,.44,1);}
[role='treeitem'] > div[aria-expanded] > span:first-child .codicon::before{content:'\\eab6'!important;}
[role='treeitem'] > div[aria-expanded='true'] > span:first-child .codicon{transform:rotate(90deg);}}}
@media (prefers-reduced-motion:reduce){${$T} [data-project-tree] [role='treeitem'] > div[aria-expanded] > span:first-child .codicon{transition:none;}}
${CLAUDE_TREE_DEPTH_CSS} ${$T} [data-project-tree] [role='treeitem'] > div{padding-left:calc(7px + var(--cs-tree-depth,23) * 10px)!important;padding-right:7px!important;border-radius:6px;}
${$T}{[data-project-tree]{[role='treeitem'] > div:not(.italic){color:var(--cs-ink,currentColor)!important;}
[role='treeitem'] > div > span:first-child{width:12px;flex:0 0 12px;}
[role='treeitem'] > div:hover{background-color:var(--cs-quiet-fill-hover)!important;}
[role='treeitem'] > div[aria-selected='true']{background-color:var(--cs-fill-control)!important;}}
[data-project-tree]:is(:hover,:focus-within) [role='treeitem'] > div{background-image:repeating-linear-gradient(to right,var(--cs-hairline) 0 1px,transparent 1px 10px);background-origin:border-box;background-position:14px 0;background-repeat:no-repeat;background-size:calc(var(--cs-tree-depth,23) * 10px) 100%;}
[data-claude-file-name]{height:32px!important;padding:0 8px!important;> :is([data-claude-mode='rendered'],[data-claude-mode='source']):not([class~='underline']){width:24px;height:24px;transition:background-color 60ms cubic-bezier(.165,.84,.44,1);}
> :is([data-claude-mode='rendered'],[data-claude-mode='source']):not([class~='underline']):hover{background:var(--cs-quiet-fill-hover);}
> div:has(> button){gap:4px!important;}}
[data-claude-file-name][data-claude-has~="child-claude-mode"] [data-claude-edit='open'],[data-claude-file-name] [data-claude-edit='cancel'],[data-claude-file-name] [data-claude-edit='save']:disabled{display:none!important;}
[data-claude-file-name]{:is([data-claude-edit='open'],[data-claude-edit-done]){display:grid!important;place-items:center;width:24px;height:24px;padding:0!important;border-radius:6px;font-size:0!important;color:var(--cs-ink-2)!important;transition:background-color 60ms cubic-bezier(.165,.84,.44,1);}
:is([data-claude-edit='open'],[data-claude-edit-done]):hover{background:var(--cs-quiet-fill-hover);color:var(--cs-ink)!important;}
:is([data-claude-edit='open'],[data-claude-edit-done]) svg{width:16px!important;height:16px!important;}
[data-claude-edit='save']{height:22px;padding:0 9px!important;border-radius:6px!important;background:var(--cs-file-tab)!important;color:var(--cs-ink)!important;font-size:12px!important;font-weight:500!important;box-shadow:none!important;}
[data-claude-edit='save'] svg{display:none;}}
[data-claude-preview-column]{.preview-markdown{padding:20px 22px 32px!important;font-size:15px!important;line-height:24px!important;}
.preview-markdown :is(p,li){font-size:15px!important;line-height:24px!important;}
.preview-markdown h1{margin:0 0 12px!important;font-size:24px!important;line-height:30px!important;font-weight:700!important;letter-spacing:normal!important;}
.preview-markdown h2{margin:28px 0 8px!important;font-size:20px!important;line-height:28px!important;font-weight:600!important;letter-spacing:normal!important;}
.preview-markdown h3{margin:24px 0 6px!important;font-size:17px!important;line-height:24px!important;font-weight:600!important;}
.preview-markdown :not(pre) > code{padding:1px 6px!important;border:1px solid var(--cs-filter-edge)!important;border-radius:5px!important;background:var(--cs-filter-bg)!important;color:var(--cs-ink)!important;font-size:13px!important;}}
[data-claude-tree-filter]{display:flex;flex:none;align-items:center;gap:7px;box-sizing:border-box;height:24px;margin:4px 8px 8px;padding:0 8px;border:1px solid var(--cs-filter-edge);border-radius:6px;background:var(--cs-filter-bg);color:var(--cs-ink-3,currentColor);}
[data-claude-tree-filter]:focus-within{border-color:color-mix(in srgb,var(--cs-ink,currentColor) 28%,transparent);}
[data-claude-tree-filter]{> svg{flex:none;width:14px;height:14px;}
> input{flex:1 1 auto;min-width:0;height:100%;padding:0;border:0;outline:0;background:transparent;color:var(--cs-ink);font:inherit;font-size:14px;}
> input::placeholder{color:var(--cs-ink-3,currentColor);}}}
${$T}[data-claude-files-view='empty'] [data-claude-tree-filter],${$T} [data-claude-tree-results]{display:none;}
${$T}[data-claude-tree-filtering] [data-tree-group='grp-files'] [data-project-tree]{display:none!important;}
${$T}[data-claude-tree-filtering]:not([data-claude-files-view='empty']) [data-claude-tree-results]{display:block;flex:1 1 0%;min-height:0;overflow:auto;padding-bottom:8px;}
${$T}{[data-claude-tree-results]{[data-claude-result]{display:flex;align-items:center;gap:7px;height:22px;padding:0 12px;border-radius:6px;font-size:14px;white-space:nowrap;color:var(--cs-ink);cursor:default;}
[data-claude-result]:hover{background:var(--cs-quiet-fill-hover);}
[data-claude-result][aria-selected='true']{background:var(--cs-fill-control);}
[data-claude-result-icon]{flex:none;}
[data-claude-result-name]{flex:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;}
[data-claude-result-dir]{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:var(--cs-ink-3,currentColor);}
[data-claude-results-note]{padding:6px 12px;font-size:13px;color:var(--cs-ink-3,currentColor);}}
:is([data-claude-files-menu],[data-claude-tab-list],[data-claude-changes-search]){position:fixed;z-index:2147483000;box-sizing:border-box;border:1px solid var(--cs-menu-edge);border-radius:var(--cs-menu-radius);background:var(--cs-menu-bg);box-shadow:0 8px 24px var(--cs-menu-shadow,rgb(0 0 0 / 25%));color:var(--cs-ink);}
:is([data-claude-files-menu],[data-claude-tab-list]){min-width:220px;padding:var(--cs-menu-padding);font-size:14px;}
[data-claude-files-menu]{line-height:20px;-webkit-app-region:no-drag;}
[data-claude-files-menu='sub']{min-width:126px;}
[data-claude-files-menu] > [data-claude-menu-row]{display:flex;align-items:center;gap:12px;height:var(--cs-menu-item-height);padding:var(--cs-menu-item-padding);border-radius:var(--cs-menu-item-radius);white-space:nowrap;cursor:default;outline:none;}}
${$H} [data-claude-files-menu] > [data-claude-menu-row][aria-disabled='true']{opacity:.45;cursor:default;}
${$T}{[data-claude-files-menu]{> [data-claude-menu-row]:is(:hover,:focus-visible,[data-claude-menu-open]){background:var(--cs-menu-hover);}
[data-claude-menu-tail]{display:flex;align-items:center;gap:10px;margin-left:auto;color:var(--cs-ink-3,currentColor);}
[data-claude-menu-tail] > svg{width:14px;height:14px;}
[data-claude-menu-check]{color:var(--cs-menu-check);stroke-width:1.6;}
> [role='separator']{height:1px;margin:var(--cs-menu-separator-margin);background:var(--cs-menu-edge);}}
[data-claude-terminal-action='more'][aria-expanded='true']{background:var(--cs-menu-hover,var(--ui-row-hover-background))!important;color:var(--cs-ink)!important;}}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-tree-split] > [data-claude-side-column]{order:1;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-tree-split] > [data-claude-sash='tree']{order:2;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-tree-split] > [data-claude-preview-column]{order:3;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-preview-column] > [data-tree-group]:not([data-pane-host]):not(#claude-file-joined){margin-left:0!important;margin-right:var(--cs-card-gap,4px)!important;border-left-width:0!important;border-right-width:1px!important;border-top-left-radius:0!important;border-bottom-left-radius:0!important;border-top-right-radius:var(--cs-card-radius,10px)!important;border-bottom-right-radius:var(--cs-card-radius,10px)!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-pane-host^='preview-tile:']{border-bottom-left-radius:0!important;border-bottom-right-radius:calc(var(--cs-card-radius,10px) - 1px)!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host]):not(#claude-file-joined){margin-left:var(--cs-card-gap,4px)!important;margin-right:0!important;border-left-color:var(--cs-card-edge)!important;border-right:1px solid var(--cs-file-divider,var(--cs-card-edge))!important;border-top-left-radius:var(--cs-card-radius,10px)!important;border-bottom-left-radius:var(--cs-card-radius,10px)!important;border-top-right-radius:0!important;border-bottom-right-radius:0!important;}
${$T}[data-claude-tree-left][data-claude-files-view='split'] [data-tree-group='grp-files'] div:has(> [data-project-tree]){grid-template-columns:var(--cs-files-tree-wide,240px) minmax(0,1fr);}
${$T}[data-claude-tree-left][data-claude-files-view='split'] [data-tree-group='grp-files'] :is([data-claude-tree-filter],[data-project-tree],[data-claude-tree-results]){grid-column:1;}
${$T}[data-claude-tree-left][data-claude-files-view='split'] [data-claude-files-empty]{grid-column:2;border-right:0;border-left:1px solid var(--cs-file-divider,var(--cs-card-edge));}
${$T}{.cm-line.cm-claude-indent{background-image:repeating-linear-gradient(to right,color-mix(in srgb,var(--cs-ink,currentColor) 16%,transparent) 0 1px,transparent 1px calc(var(--cs-tab-size,4) * var(--cs-space-width,0.3em)));background-size:calc(var(--cs-indent-levels,0) * var(--cs-tab-size,4) * var(--cs-space-width,0.3em)) 100%;background-repeat:no-repeat;background-origin:content-box;}
.cm-claude-space{background:radial-gradient(circle,color-mix(in srgb,var(--cs-ink,currentColor) 35%,transparent) 0 1px,transparent 1.4px) 0 55% / var(--cs-space-width,0.3em) 100% repeat-x;}
.cm-claude-tab{position:relative;}
.cm-claude-tab::before{content:'\\2192';position:absolute;left:0;color:color-mix(in srgb,var(--cs-ink,currentColor) 35%,transparent);font-size:0.85em;pointer-events:none;}}
${$T}[data-claude-scroll-past-end] [data-claude-preview-column] .cm-content{padding-bottom:max(0px,calc(var(--cs-editor-height,50vh) - 2em))!important;}
${$T}[data-claude-autosave] [data-claude-file-name] [data-claude-edit='save']{display:none!important;}
${$T} [data-claude-files-header] > button:has(.codicon-eye-closed,.codicon-eye){display:none!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:']:not(#claude-file-tab){min-width:min(96px,100%)!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:'][data-claude-tab-tight]:not(#claude-file-tab){position:relative!important;padding:0!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:'][data-claude-tab-tight]:not(#claude-file-tab) > span:last-child[data-claude-has~="tab-close"]{position:absolute!important;inset:0!important;display:grid!important;place-items:center;opacity:0!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:'][data-claude-tab-tight]:not(#claude-file-tab):is(:hover,:focus-within) > span:last-child[data-claude-has~="tab-close"]{opacity:1!important;}
${$T}:is([data-claude-file-joined],[data-claude-file-over]) [data-claude-preview-column] [role='tab'][data-tree-tab^='preview-tile:file:'][data-claude-tab-tight]:not(#claude-file-tab):is(:hover,:focus-within) > .pane-tab-content{visibility:hidden;}
${$T}{[data-claude-preview-column] [role='tab'][data-claude-tab-overflow]:not(#claude-file-tab){display:none!important;}
[data-claude-tab-more]{display:grid;flex:none;place-items:center;width:32px;height:24px;margin-left:4px;border-radius:6px;background:var(--cs-file-tab);color:var(--cs-ink);-webkit-app-region:no-drag;}
[data-claude-tab-more] > svg{width:15px;height:15px;}
[data-claude-tab-list]{> [title]{display:flex;align-items:center;gap:8px;height:28px;padding:0 6px 0 10px;border-radius:6px;white-space:nowrap;cursor:default;}
> [title]:hover{background:var(--cs-menu-hover);}
> [title] > span:nth-child(2){flex:1 1 auto;}
> [title] > button{display:grid;place-items:center;width:18px;height:18px;border-radius:4px;color:var(--cs-ink-3,currentColor);}
> [title] > button:hover{background:color-mix(in srgb,var(--cs-ink,currentColor) 12%,transparent);color:var(--cs-ink);}
> [title] > button > svg{width:12px;height:12px;}
[data-claude-result-icon]::before{content:'';display:block;width:12px;height:12px;background:var(--cs-file-icon) center / contain no-repeat;}}}
${$T}[data-claude-file-joined][data-claude-files-view='both'] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host]):not(#claude-file-joined):not(#claude-divider){border-left-width:0!important;}
${$T}[data-claude-file-joined][data-claude-files-view='both'] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host])::after{content:'';position:absolute;top:32px;bottom:0;left:0;width:1px;background:var(--cs-file-divider,var(--cs-card-edge));pointer-events:none;z-index:3;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host]):not(#claude-file-joined):not(#claude-divider){border-right-width:0!important;border-left-width:1px!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-side-column] [data-tree-group='grp-files']:not([data-pane-host])::after{left:auto;right:0;}
${$T}[data-claude-tree-left] [data-claude-files-header] > [data-claude-terminal-header='files-actions']{display:contents;}
${$T}[data-claude-tree-left] [data-claude-files-header] [data-claude-terminal-action='tree']{order:-1;margin-right:4px;}
${$T}[data-claude-tree-left] [data-claude-files-header='true']{padding-left:6px!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-files-header] > :not([data-claude-terminal-header='files-actions']),${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-files-header] [data-claude-terminal-action]:not([data-claude-terminal-action='tree']){visibility:hidden!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-preview-column] > [data-tree-group]:not([data-pane-host]):not(#claude-file-joined):not(#claude-tree-span){overflow:visible!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-preview-column] [data-zone-tabstrip]{position:relative!important;z-index:4;margin-left:calc(36px - var(--cs-tree-span,36px))!important;border-top-left-radius:0!important;background:transparent!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-preview-column] [data-panel-header]{background:transparent!important;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-file-actions]{display:flex!important;flex-shrink:0;align-items:center;gap:var(--cs-bar-gap);margin-left:auto;padding-right:8px;}
${$T}[data-claude-tree-left][data-claude-file-joined][data-claude-files-view='both'] [data-claude-file-actions] [data-claude-terminal-action='tree']{display:none!important;}
${$T}[data-claude-tree-left][data-claude-files-view='file'] [data-claude-file-actions]{display:contents!important;}
${$T}[data-claude-tree-left][data-claude-files-view='file'] [data-claude-file-actions] > [data-claude-terminal-action='tree']{order:-1;margin:0 0 0 2px;}
${$T}[data-claude-tree-left][data-claude-files-view='file'] [data-claude-file-actions] > [data-claude-terminal-action='search']{margin-left:auto;}
${$T}[data-claude-tree-left][data-claude-files-view='file'] [data-claude-file-actions] > :last-child{margin-right:8px;}
${$H}{--cs-diff-bg: var(--ui-editor-surface-background, Canvas);--cs-diff-added: #1A7F37;--cs-diff-removed: #CF222E;--cs-diff-added-line: color-mix(in lab, var(--cs-diff-bg) var(--cs-diff-line-mix, 80%), var(--cs-diff-added));--cs-diff-removed-line: color-mix(in lab, var(--cs-diff-bg) var(--cs-diff-line-mix, 80%), var(--cs-diff-removed));--cs-diff-added-word: color-mix(in srgb, var(--cs-diff-added) 15%, transparent);--cs-diff-removed-word: color-mix(in srgb, var(--cs-diff-removed) 15%, transparent);}
${$H}[data-hermes-mode='light']{--cs-diff-line-mix: 88%;}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--cs-diff-bg: #262731;--cs-diff-added: #32CF49;--cs-diff-removed: #E52C52;--cs-diff-added-word: color-mix(in srgb, var(--cs-diff-added) 20%, transparent);--cs-diff-removed-word: color-mix(in srgb, var(--cs-diff-removed) 20%, transparent);}
${$T}{[data-claude-changes-host] > :not([data-claude-changes]){display:none!important;}
[data-claude-changes-hermes] > :not([data-claude-changes]){flex:1 1 auto;height:auto;min-height:0;}
[data-claude-changes][data-claude-changes-view='hermes']{flex:none;}
[data-claude-changes][data-claude-changes-view='hermes'] :is([data-claude-changes-body],[data-claude-changes-scope],[data-claude-changes-title],[data-claude-changes-action='search'],[data-claude-changes-action='list'],[data-claude-changes-action='expand']){display:none;}
[data-claude-changes] [hidden]{display:none!important;}
:is([data-claude-changes-host],[data-claude-changes-hermes]){display:flex!important;flex-direction:column!important;height:100%!important;min-height:0!important;}
[data-claude-changes]{display:flex;flex:1 1 auto;flex-direction:column;min-height:0;background:var(--cs-card-bg);color:var(--cs-ink);font-size:13px;line-height:19px;}
[data-claude-changes-header]{display:flex;flex:none;align-items:center;gap:var(--cs-bar-gap);height:var(--cs-bar-height);padding:0 8px 0 6px;-webkit-app-region:no-drag;}
[data-claude-changes-header] > [data-claude-changes-action='list']{margin-inline-start:-4px;}
[data-claude-changes-scope]{display:grid;grid-auto-flow:column;align-items:center;gap:6px;min-width:0;height:var(--cs-bar-button-size);padding:0 6px 0 8px;border-radius:var(--cs-bar-button-radius);color:var(--cs-ink-2);font-size:13px;line-height:19px;white-space:nowrap;}
[data-claude-changes-scope] > span{min-width:0;overflow:hidden;text-overflow:ellipsis;}
[data-claude-changes-scope]:is(:hover,[aria-expanded='true']){background:var(--cs-menu-hover,var(--ui-row-hover-background));color:var(--cs-ink);}
[data-claude-changes-scope] > svg{width:12px;height:12px;}
[data-claude-changes-arrow]{color:var(--cs-ink-3,currentColor);}
[data-claude-changes-scope] > svg:last-child{opacity:.6;}
[data-claude-changes-title]{min-width:0;padding:0 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--cs-ink-2);}
[data-claude-changes-tools]{display:flex;align-items:center;gap:var(--cs-bar-gap);margin-left:auto;}
[data-claude-changes]{button[data-claude-changes-action]{display:grid;flex:none;place-items:center;width:var(--cs-bar-button-size);height:var(--cs-bar-button-size);border-radius:var(--cs-bar-button-radius);color:var(--cs-ink-2);}
button[data-claude-changes-action]:is(:hover,[aria-expanded='true']){background:var(--cs-menu-hover,var(--ui-row-hover-background));color:var(--cs-ink);}
button[data-claude-changes-action][aria-pressed='true']{background:var(--cs-pane-active,var(--cs-menu-hover));color:var(--cs-pane-active-glyph,var(--cs-ink));}
button[data-claude-changes-action] > svg{width:16px;height:16px;}}
[data-claude-changes]:not([data-claude-changes-has-files]) [data-claude-changes-action='search']{display:none;}
[data-claude-changes-body]{display:flex;flex:1 1 auto;min-height:0;}
[data-claude-changes-diffs]{flex:1 1 auto;min-width:0;overflow:auto;background:var(--cs-diff-bg);}
[data-claude-changes-list]{order:2;flex:0 0 var(--cs-changes-list-width,240px);box-sizing:border-box;min-width:0;overflow:auto;padding:5px 4px;border-left:1px solid var(--cs-file-divider,var(--cs-card-edge));outline:none;}
[data-claude-changes][data-claude-changes-position='left'] [data-claude-changes-list]{order:-2;border-left:0;border-right:1px solid var(--cs-file-divider,var(--cs-card-edge));}
[data-claude-changes-resize]{position:relative;z-index:2;order:1;flex:0 0 4px;margin:0 -2px;cursor:col-resize;touch-action:none;}
[data-claude-changes][data-claude-changes-position='left'] [data-claude-changes-resize]{order:-1;}
[data-claude-changes]:is([data-claude-changes-files='hidden'],:not([data-claude-changes-has-files])) :is([data-claude-changes-list],[data-claude-changes-resize]){display:none;}
[data-claude-changes-empty]{display:none;}
[data-claude-changes]:not([data-claude-changes-has-files]){[data-claude-changes-diffs]{display:none;}
[data-claude-changes-empty]{display:flex;flex:1 1 auto;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;text-align:center;font-size:13px;line-height:19px;color:var(--cs-ink);}}
[data-claude-changes-empty]{> p{max-width:36ch;margin:0;}
> p + p{margin-top:-8px;font-size:12px;line-height:15px;color:var(--cs-ink-3,currentColor);}
> svg{width:28px;height:28px;color:var(--cs-ink-3,currentColor);}}
[data-claude-changes-retry]{height:24px;padding:0 8px;border:1px solid var(--cs-edge,var(--cs-card-edge));border-radius:6px;color:var(--cs-ink);}
[data-claude-changes-retry]:hover{background:var(--cs-menu-hover,var(--ui-row-hover-background));}
[data-claude-changes-spinner]{width:24px;height:24px;box-sizing:border-box;border:2px solid var(--cs-ink-3,currentColor);border-right-color:transparent;border-radius:50%;animation:claude-working-turn 800ms linear infinite;}
[data-claude-changes-banner]{padding:5px 8px;font-size:13px;line-height:19px;color:var(--cs-ink-3,currentColor);}
[data-claude-diff-file]{container-type:inline-size;}
[data-claude-diff-head]{position:sticky;top:0;z-index:4;display:flex;align-items:center;gap:4px;height:32px;padding:0 8px;background:color-mix(in srgb,var(--cs-ink) 9.75%,var(--cs-diff-bg));white-space:nowrap;cursor:default;outline:none;}
[data-claude-diff-head]:hover{background:color-mix(in srgb,var(--cs-ink) 14.5%,var(--cs-diff-bg));}
[data-claude-diff-head]:focus-visible{box-shadow:inset 0 0 0 1px var(--cs-accent,var(--theme-primary,currentColor));}
[data-claude-diff-chevron]{display:grid;flex:none;place-items:center;width:16px;height:16px;color:var(--cs-ink-3,currentColor);}
[data-claude-diff-chevron] > svg{width:16px;height:16px;transition:transform 60ms;}
[data-claude-diff-file][aria-expanded='false'] [data-claude-diff-chevron] > svg{transform:rotate(-90deg);}
[data-claude-diff-label]{display:flex;align-items:baseline;gap:4px;min-width:0;overflow:hidden;white-space:nowrap;}
:is([data-claude-diff-head],[data-claude-changes-row]) [data-claude-diff-name]{flex:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;}
[data-claude-diff-head] [data-claude-diff-name]{color:var(--cs-ink-2);}
:is([data-claude-diff-head],[data-claude-changes-row]) [data-claude-diff-dir]{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:12px;line-height:15px;color:var(--cs-ink-3,currentColor);}
[data-claude-diff-dir][data-clipped]{opacity:0;}
[data-claude-changes-search] b[data-lit]{font-weight:600;color:var(--cs-ink);}
[data-claude-diff-chips]{display:flex;flex-shrink:9999;gap:4px;min-width:0;overflow:hidden;}
[data-claude-diff-chip]{min-width:0;overflow:hidden;text-overflow:ellipsis;color:var(--cs-ink-3,currentColor);}
[data-claude-diff-counts]{display:flex;flex:none;align-items:center;gap:2px;font-variant-numeric:tabular-nums;}
[data-claude-diff-added]{color:var(--cs-diff-added);}
[data-claude-diff-removed]{color:var(--cs-diff-removed);}
[data-claude-diff-actions]{display:flex;flex:none;align-items:center;gap:4px;margin-left:auto;}
[data-claude-diff-actions] > button[data-claude-changes-action]{width:22px!important;height:22px!important;border-radius:6px;}}
@container (max-width:240px){${$T} [data-claude-diff-actions] > [data-claude-changes-action='open']{display:none;}}
${$T}{[data-claude-diff-file][aria-expanded='false'] > [data-claude-diff-body]{display:none;}
[data-claude-diff-body]{padding:0 0 8px;}
[data-claude-diff-note]{display:flex;align-items:center;gap:10px;padding:6px 12px 10px 28px;font-size:13px;color:var(--cs-ink-3,currentColor);}
[data-claude-diff-link]{color:var(--cs-ink-2);text-decoration:underline;text-underline-offset:3px;}
[data-claude-diff-table]{margin:0;overflow-x:auto;font-family:ui-monospace,'Cascadia Mono',Consolas,monospace;font-size:12px;line-height:17px;}
[data-claude-diff-table='unified'] > [data-claude-diff-row]:not([data-claude-diff-row='hunk']){display:grid;grid-template-columns:calc(max(3ch,var(--cs-ln-width,3ch)) + 3ch) calc(2ch + 2px) minmax(0,1fr);min-width:max-content;}
[data-claude-diff-table] [data-claude-diff-num]{padding:0 1ch 0 2ch;}
[data-claude-diff-table='unified'] [data-claude-diff-sign]{padding-left:2px;}}
${$T}[data-hermes-mode] [data-claude-changes][data-claude-changes-wrap='on'] [data-claude-diff-table] > [data-claude-diff-row]{min-width:0;}
${$T}{[data-claude-diff-table='split'] > [data-claude-diff-row]:not([data-claude-diff-row='hunk']){display:grid;grid-template-columns:repeat(2,calc(max(3ch,var(--cs-ln-width,3ch)) + 3ch) minmax(0,1fr));}
[data-claude-diff-num]{padding-right:8px;text-align:right;color:color-mix(in lab,var(--cs-ink) 65%,var(--cs-diff-bg));user-select:none;}
[data-claude-diff-sign]{color:var(--cs-ink-3,currentColor);user-select:none;}
[data-claude-diff-code]{padding-right:12px;white-space:pre;}
[data-claude-changes][data-claude-changes-wrap='on'] [data-claude-diff-code]{white-space:pre-wrap;overflow-wrap:anywhere;}
[data-claude-diff-row='add'],:is([data-claude-diff-side='add'],[data-claude-diff-num='add']){background:var(--cs-diff-added-line);}
[data-claude-diff-row='del'],:is([data-claude-diff-side='del'],[data-claude-diff-num='del']){background:var(--cs-diff-removed-line);}
:is([data-claude-diff-row='add'] :is([data-claude-diff-sign],[data-claude-diff-num]),[data-claude-diff-num='add']){color:var(--cs-diff-added);}
:is([data-claude-diff-row='del'] :is([data-claude-diff-sign],[data-claude-diff-num]),[data-claude-diff-num='del']){color:var(--cs-diff-removed);}
:is([data-claude-diff-row='add'],[data-claude-diff-side='add']) mark{border-radius:3px;background:var(--cs-diff-added-word);color:inherit;}
:is([data-claude-diff-row='del'],[data-claude-diff-side='del']) mark{border-radius:3px;background:var(--cs-diff-removed-word);color:inherit;}
[data-claude-diff-side='none']{background:color-mix(in srgb,var(--cs-ink,currentColor) 3%,transparent);}
[data-claude-diff-row='hunk']{height:8px;background:color-mix(in lab,var(--cs-diff-bg) 85%,var(--cs-ink));}
:is([data-claude-changes-row],[data-claude-changes-folder],[data-claude-changes-section]){display:flex;align-items:center;gap:4px;box-sizing:border-box;width:100%;height:24px;margin:0;padding:0 8px;border-radius:6px;color:var(--cs-ink);font-size:13px;line-height:19px;text-align:start;white-space:nowrap;cursor:default;outline:none;}
[data-claude-changes-list] :is([data-claude-changes-row],[data-claude-changes-folder])[data-depth]{padding-inline-start:calc(8px + var(--cs-tree-depth) * 10px);}
[data-claude-changes-list]:is(:hover,:focus-within) :is([data-claude-changes-row],[data-claude-changes-folder])[data-depth]{background-image:repeating-linear-gradient(to right,var(--cs-file-divider,var(--cs-card-edge)) 0 1px,transparent 1px 10px);background-position:14px 0;background-size:calc(var(--cs-tree-depth) * 10px) 100%;background-repeat:no-repeat;}
[data-claude-changes-row]{> [data-claude-diff-label]{flex:1 1 auto;}
> [data-claude-diff-counts]{margin-left:auto;padding-left:4px;font-size:12px;line-height:15px;}}
:is([data-claude-changes-row],[data-claude-changes-folder],[data-claude-changes-section]):hover{background-color:color-mix(in srgb,var(--cs-ink) 7.5%,transparent);}
:is([data-claude-changes-row][aria-current='true'],[data-claude-changes-search-list] > [data-claude-changes-row][aria-selected='true']){background-color:color-mix(in srgb,var(--cs-ink) 10%,transparent);}
[data-claude-changes-list] [role='treeitem']:focus-visible{box-shadow:inset 0 0 0 1px var(--cs-accent,var(--theme-primary,currentColor));}
:is([data-claude-changes-folder],[data-claude-changes-section]) > svg{flex:none;width:12px;height:12px;color:var(--cs-ink-3,currentColor);transition:transform 60ms;}
:is([data-claude-changes-folder],[data-claude-changes-section])[aria-expanded='true'] > svg{transform:rotate(90deg);}
[data-claude-changes-folder] > [data-claude-diff-name]{min-width:0;overflow:hidden;text-overflow:ellipsis;}
[data-claude-changes-group]{margin-top:4px;padding-top:4px;border-top:1px solid var(--cs-file-divider,var(--cs-card-edge));}
[data-claude-section-label]{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;color:var(--cs-ink-2);}
[data-claude-section-count]{flex:none;font-size:12px;line-height:15px;font-variant-numeric:tabular-nums;color:var(--cs-ink-3,currentColor);}
[data-claude-changes] [data-claude-result-icon],[data-claude-changes-search] [data-claude-result-icon]{flex:none;}
:is([data-claude-changes],[data-claude-changes-search]) [data-claude-result-icon]::before{content:'';display:block;width:12px;height:12px;background:var(--cs-file-icon) center / contain no-repeat;}
[data-claude-changes-search]{display:flex;flex-direction:column;max-width:calc(100vw - 16px);font-size:13px;line-height:19px;}
[data-claude-changes-search-field]{padding:10px 12px;border-bottom:1px solid var(--cs-menu-edge);}
[data-claude-changes-search-field] > input,[data-claude-branch-search] > input{width:100%;border:0;outline:0;background:transparent;color:var(--cs-ink);font:inherit;font-size:14px;}
:is([data-claude-changes-search-field],[data-claude-branch-search]) > input::placeholder{color:var(--cs-ink-3,currentColor);}
[data-claude-changes-search-list]{max-height:336px;overflow:auto;padding:4px;}
[data-claude-changes-search-list] > [data-claude-changes-row]{height:28px;}
[data-claude-changes-search-more]{padding:6px 8px;font-size:13px;line-height:19px;color:var(--cs-ink-3,currentColor);user-select:none;}
[data-claude-changes-search-more]:empty{display:none;}
[data-claude-files-menu][data-claude-branch-menu]{min-width:300px;padding:0 4px 4px;}
[data-claude-branch-search]{margin:0 -4px 4px;padding:9px 14px;border-bottom:1px solid var(--cs-menu-edge);}
[data-claude-branch-list]{max-height:300px;overflow:auto;> [data-claude-menu-row]{display:flex;align-items:center;gap:12px;height:28px;padding:0 10px;border-radius:6px;white-space:nowrap;}
> [data-claude-menu-row]:is(:hover,:focus-visible){outline:none;background:var(--cs-menu-hover);}}
[data-claude-menu-empty]{padding:6px 10px;color:var(--cs-ink-3,currentColor);}}
${$T}[data-claude-expanded='changes'] [data-tree-split] > div:not(:has([data-tree-group='grp-review'])):not(:has([data-tree-group='grp-sessions'])){display:none!important;}
${$T}[data-claude-expanded='changes'] [data-tree-split] [data-tree-split] > div:not(:has([data-tree-group='grp-review'])){display:none!important;}
${$T}[data-claude-expanded='changes'] [data-tree-split] > div:has([data-tree-group='grp-review']):not(:has([data-tree-group='grp-sessions'])),${$T}[data-claude-expanded='changes'] [data-tree-split] [data-tree-split] > div:has([data-tree-group='grp-review']){flex:1 1 0%!important;max-width:none!important;max-height:none!important;}
${$T} [title]:is([data-project-tree] [role='treeitem'] > div[title]:not([aria-expanded]),[data-claude-tree-results] [title],[data-claude-tab-list] > [title],[data-claude-changes] [title],[data-claude-changes-search] [title]):is([title$='.png' i],[title$='.jpg' i],[title$='.jpeg' i],[title$='.gif' i],[title$='.webp' i],[title$='.bmp' i],[title$='.ico' i],[title$='.svg' i],[title$='.avif' i]),${$T} [role='tab'][data-tree-tab^='preview-tile:file:']:is([data-tree-tab$='.png' i],[data-tree-tab$='.jpg' i],[data-tree-tab$='.jpeg' i],[data-tree-tab$='.gif' i],[data-tree-tab$='.webp' i],[data-tree-tab$='.bmp' i],[data-tree-tab$='.ico' i],[data-tree-tab$='.svg' i],[data-tree-tab$='.avif' i]){--cs-file-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect x='1.5' y='2.5' width='13' height='11' rx='2' fill='%23FF678D'/%3E%3Ccircle cx='5.4' cy='6' r='1.3' fill='%23262731'/%3E%3Cpath d='M2.5 12.2 6.4 8.6l2.2 2 2.1-1.7 2.8 3.3z' fill='%23262731'/%3E%3C/svg%3E");}
${$T}[dir='rtl']{[data-slot='composer-root']{[data-slot='composer-fade'] > div:last-child > div[class*='[grid-area:controls]']{margin:0 0 10px var(--cs-composer-trailing)!important;}
[data-slot='composer-fade'] > div:last-child > div[data-claude-has~="child-add-context"]{left:auto!important;right:8px!important;}
[data-slot='composer-fade'] > div:last-child [data-slot='fan-menu-anchor'][data-claude-has~="dictation-anchor"]{left:auto!important;right:40px!important;}
[data-slot='composer-fade'] > div:last-child span[data-claude-has~="child-start-voice"]{left:auto!important;right:72px!important;}
[data-slot='composer-fade'] > div:last-child button[type='submit']{right:auto!important;left:8px!important;}
[data-slot='composer-fade'] > div:last-child button:has(> .tabler-icon-layers-intersect-2){right:auto!important;left:40px!important;}
button[data-tour='model-pill']:has(+ [data-claude-model-paired]){padding:0 6px 0 3px!important;border-right:1px solid transparent!important;border-left:0!important;border-radius:0 8px 8px 0!important;}
button[data-testid='reasoning-pill'][data-claude-model-paired]{margin-left:0!important;margin-right:calc(-1 * var(--composer-control-gap,4px))!important;padding:0 3px 0 6px!important;border-left:1px solid transparent!important;border-right:0!important;border-radius:8px 0 0 8px!important;}}
[data-slot='statusbar'] button[data-claude-docked][data-claude-docked-rtl]{left:auto!important;right:var(--cs-dock-right)!important;}}
`
const CSS=`${GEOMETRY_CSS} ${$H} :not([data-claude-search-dialog],[data-claude-search-dialog] *)::-webkit-scrollbar{width:10px;height:10px;background:transparent;}
${$H} :not([data-claude-search-dialog],[data-claude-search-dialog] *)::-webkit-scrollbar-track,${$H} :not([data-claude-search-dialog],[data-claude-search-dialog] *)::-webkit-scrollbar-corner{background:transparent;}
${$H} :not([data-claude-search-dialog],[data-claude-search-dialog] *)::-webkit-scrollbar-button{display:none;width:0;height:0;}
${$H} :not([data-claude-search-dialog],[data-claude-search-dialog] *)::-webkit-scrollbar-thumb{min-width:28px;min-height:28px;border:2px solid transparent;border-radius:999px;background-color:var(--cs-scrollbar-thumb,color-mix(in srgb,var(--cs-ink) 35%,transparent));background-clip:padding-box;}
${$H} :not([data-claude-search-dialog],[data-claude-search-dialog] *)::-webkit-scrollbar-thumb:hover{background-color:color-mix(in srgb,var(--cs-ink) 55%,transparent);background-clip:padding-box;}
${$H}{--sticky-human-top: 0px;--cs-canvas: var(--ui-chat-surface-background);--cs-rail: var(--ui-sidebar-surface-background);--cs-card: var(--dt-card, var(--ui-editor-surface-background));--cs-raised: var(--dt-popover, var(--ui-widget-surface-background));--cs-bubble-solid: var(--ui-chat-bubble-background);--cs-bubble: var(--dt-user-bubble, var(--cs-bubble-solid));--cs-status-panel: color-mix(
    in srgb,
    var(--ui-bg-tertiary, var(--cs-card)) 32.5%,
    var(--cs-canvas)
  );--cs-ink: var(--ui-text-primary);--cs-ink-2: var(--ui-text-secondary);--cs-ink-3: var(--ui-text-tertiary);--cs-edge: var(--ui-stroke-secondary);--cs-edge-soft: var(--ui-stroke-tertiary);--cs-hover: var(--ui-row-hover-background);--cs-pressed: var(--ui-row-active-background);--cs-rail-label: color-mix(in srgb, var(--cs-ink) 90%, var(--cs-rail));--cs-rail-muted: color-mix(in srgb, var(--cs-ink) 65%, var(--cs-rail));--cs-rail-hover: color-mix(in srgb, var(--cs-ink) 4%, transparent);--cs-rail-active: color-mix(in srgb, var(--cs-ink) 7%, transparent);--cs-brand: var(--dt-primary);--cs-on-brand: var(--dt-primary-foreground);--cs-good: var(--ui-green);--cs-danger: var(--dt-destructive);--cs-quiet-hover: color-mix(in srgb, var(--cs-ink) 7.5%, transparent);--cs-pop-shadow: 0 8px 24px color-mix(in srgb, black 32%, transparent), 0 2px 6px color-mix(in srgb, black 20%, transparent);}
${$H}[data-hermes-mode='light']{--cs-quiet-hover: color-mix(in srgb, var(--cs-ink) 5%, transparent);--cs-pop-shadow: 0 8px 24px color-mix(in srgb, black 12%, transparent), 0 2px 6px color-mix(in srgb, black 8%, transparent);}
${$H}[data-hermes-theme='claude-chat']{--theme-stroke-primary-accent-mix: 0%;--theme-stroke-secondary-accent-mix: 0%;--theme-stroke-tertiary-accent-mix: 0%;--theme-stroke-quaternary-accent-mix: 0%;--theme-fill-primary-accent-mix: 0%;--theme-fill-secondary-accent-mix: 0%;--theme-fill-tertiary-accent-mix: 0%;--theme-fill-quaternary-accent-mix: 0%;--theme-fill-quinary-accent-mix: 0%;--theme-row-hover-accent-mix: 0%;--theme-row-active-accent-mix: 0%;--radius-scalar: 0.6;--cs-card: var(--theme-card-seed);--cs-raised: var(--theme-elevated-seed);--cs-bubble-solid: var(--theme-bubble-seed);--cs-bubble: var(--dt-user-bubble, var(--cs-bubble-solid));}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark']{--cs-ink: var(--theme-foreground);--cs-edge: var(--dt-border);--cs-edge-soft: var(--dt-composer-ring);--ui-widget-surface-background: var(--theme-elevated-seed);}
${$H}[data-hermes-theme='claude-chat']:not([data-hermes-glass]){--cs-canvas: var(--theme-background-seed);--ui-chat-surface-background: var(--cs-canvas);--cs-rail: var(--theme-sidebar-seed);--ui-sidebar-surface-background: var(--theme-sidebar-seed);}
${$H}[data-hermes-theme='claude-chat'][data-hermes-glass]{--cs-canvas: var(--ui-chat-surface-background);--cs-rail: var(--ui-sidebar-surface-background);--ui-bg-chrome: var(--theme-background-seed);--ui-bg-sidebar: var(--theme-sidebar-seed);}
${$H}[data-hermes-theme='claude-chat']:not([data-hermes-glass]),${$H}[data-hermes-theme='claude-chat']:not([data-hermes-glass]) body{background-color:var(--cs-canvas)!important;}
${$H}[data-hermes-theme^='claude-chat-accent-']{--theme-stroke-primary-accent-mix: 0%;--theme-stroke-secondary-accent-mix: 0%;--theme-stroke-tertiary-accent-mix: 0%;--theme-fill-primary-accent-mix: 0%;--theme-fill-secondary-accent-mix: 0%;--theme-fill-tertiary-accent-mix: 0%;--theme-row-hover-accent-mix: 0%;--theme-row-active-accent-mix: 0%;--radius-scalar: 0.6;--cs-card: var(--theme-card-seed);--cs-raised: var(--theme-elevated-seed);--cs-bubble-solid: var(--theme-bubble-seed);--cs-bubble: var(--dt-user-bubble, var(--cs-bubble-solid));&[data-hermes-mode='dark']{--cs-ink: var(--theme-foreground);--cs-edge: var(--dt-border);--cs-edge-soft: var(--dt-composer-ring);--ui-widget-surface-background: var(--theme-elevated-seed);}
&:not([data-hermes-glass]){--cs-canvas: var(--theme-background-seed);--ui-chat-surface-background: var(--cs-canvas);--cs-rail: var(--theme-sidebar-seed);--ui-sidebar-surface-background: var(--theme-sidebar-seed);}
&[data-hermes-glass]{--cs-canvas: var(--ui-chat-surface-background);--cs-rail: var(--ui-sidebar-surface-background);--ui-bg-chrome: var(--theme-background-seed);--ui-bg-sidebar: var(--theme-sidebar-seed);}}
${$H}[data-hermes-theme^='claude-chat-accent-']:not([data-hermes-glass]),${$H}[data-hermes-theme^='claude-chat-accent-']:not([data-hermes-glass]) body{background-color:var(--cs-canvas)!important;}
${$H}[data-claude-composer-width='claude']{--composer-width: 768px;}
${$H}[data-claude-composer-width='claude-wide']{--composer-width: 921.6px;}
${$H}[data-claude-composer-width='claude-wider']{--composer-width: 1075.2px;}
${$H}:not([data-claude-composer-width='hermes']) [data-slot='aui_thread-content']{max-width:calc(var(--composer-width) + 64px)!important;padding-inline:32px!important;}
${$H}{[data-slot='aui_thread-content'],[data-slot='composer-rich-input']{--conversation-text-base-size: 0.875rem !important;--conversation-base-line-height: 1.25rem !important;--conversation-tool-base-size: 0.875rem !important;--conversation-caption-base-size: 0.75rem !important;--conversation-caption-base-line-height: 1.0625rem !important;}
[data-slot='aui_assistant-message-content']{font-size:var(--conversation-text-font-size,14px)!important;line-height:var(--conversation-line-height,20px)!important;pre,pre code{font-size:calc(0.8125rem * var(--chat-text-scale,1))!important;line-height:calc(1.1875rem * var(--chat-text-scale,1))!important;}
:not(pre) > code{font-size:calc(var(--conversation-text-font-size,14px) - 1px)!important;}}
[data-slot='aui_thread-content']{--conversation-turn-gap: 20px !important;--turn-block-gap: 20px !important;}
[data-slot='aui_turn-pair'] > [data-role='user'] + *:not(:has([data-slot='aui_embedded-images'])){margin-top:calc(-1 * var(--conversation-turn-gap))!important;}
[data-slot='aui_response-group'][data-claude-has~="streaming"]{> [data-slot='aui_assistant-message-root']:not(:last-child) > div:has([data-slot='aui_msg-actions']){display:none!important;}
> [data-slot='aui_assistant-message-root'] + [data-slot='aui_assistant-message-root']{margin-top:calc(-1 * var(--scaffold-block-gap,0px))!important;}}
[data-slot='aui_thread-content']{padding-top:34px!important;}
body,button,input,textarea,[contenteditable='true']{font-family:var(--font-sans,${SYSTEM_FONT})!important;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}
[data-slot='aui_thread-viewport'],[data-slot='aui_thread-content']{background:var(--cs-canvas)!important;}
[data-slot='aui_user-message-root']{background:transparent!important;}}
${$H}:not([data-claude-pinned-user-messages='off']) [data-tree-group='grp-main']:not([data-claude-has~="child-panel-header"]) [data-slot='aui_user-message-root']{top:var(--cs-bar-height)!important;}
${$H}[data-claude-pinned-user-messages='off'] [data-slot='aui_user-message-root']{position:static!important;top:auto!important;z-index:auto!important;}
${$H}{[data-slot='aui_thread-content'] > [data-claude-live-tail='true']{content-visibility:visible!important;contain-intrinsic-size:none!important;}
[data-slot='aui_assistant-message-root'],[data-slot='aui_assistant-message-content']{background:transparent!important;color:var(--cs-ink)!important;}}
${$H}[data-claude-transcript-style='terminal']{[data-slot='aui_thread-viewport'],[data-slot='aui_thread-content']{background:var(--cs-terminal-canvas,var(--cs-canvas))!important;}
[data-slot='aui_thread-content']{max-width:960px!important;margin-inline:auto!important;gap:6px!important;padding:24px 20px 40px!important;}
[data-slot='aui_thread-content'],[data-slot='aui_assistant-message-content'],[data-slot='aui_assistant-message-content'] .aui-md,[data-slot='aui_assistant-message-content'] .aui-md :where(p,li,blockquote,table),[data-slot='aui_user-inline-text'],[data-slot='aui_user-message-text']{font-family:var(--font-mono,ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace)!important;font-size:13px!important;line-height:1.55!important;color:var(--cs-terminal-ink,var(--cs-ink))!important;}
[data-slot='aui_user-message-root']{justify-content:flex-start!important;}
[data-slot='aui_user-message-root'] .composer-human-message{background:transparent!important;border-radius:0!important;padding:2px 0!important;color:var(--cs-terminal-prompt,var(--cs-ink-2))!important;}
[data-slot='aui_user-message-root'] :is([data-slot='aui_user-message-text'],[data-slot='aui_user-inline-text']){color:var(--cs-terminal-prompt,var(--cs-ink-2))!important;}
[data-slot='aui_user-message-root'] .composer-human-message::before{content:'> ';color:var(--cs-terminal-marker,var(--cs-ink-3));}
[data-slot='aui_thinking-disclosure'] :where(button,span){color:var(--cs-terminal-dim,var(--cs-ink-3))!important;font-style:italic!important;}}
${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] [data-claude-clean-interim='true'],${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] [data-claude-clean-interim-part='true'],${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] > [data-role='system']:not(:has([role='alert'])),${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] [data-slot='tool-block']:not(:has([data-slot='aui_generated-image'],[data-slot='aui_artifact-card'])),${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] [data-slot='aui_thinking-disclosure'],${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] [data-slot='aui_changed-files'],${$H}[data-claude-clean-transcript='on'] [data-slot='aui_turn-pair'][data-claude-clean-settled='true'] [data-claude-todo-card]{display:none!important;}
@keyframes claude-todo-spin{to{transform:rotate(360deg);}}
${$H}{[data-claude-todo-card]{display:flex;flex-direction:column;gap:10px;margin:8px 0 12px;padding:12px 16px;border:1px solid var(--cs-edge);border-radius:10px;background:var(--cs-card-subtle,color-mix(in srgb,var(--cs-ink) 2.5%,transparent));}
[data-claude-todo-row]{display:flex;align-items:flex-start;gap:10px;font-size:14px;line-height:20px;color:var(--cs-ink-2);}
[data-claude-todo-row][data-status='in_progress'] [data-claude-todo-text]{color:var(--cs-ink);font-weight:500;}
[data-claude-todo-row]:is([data-status='completed'],[data-status='cancelled']) [data-claude-todo-text]{color:var(--cs-ink-3);text-decoration:line-through;}
[data-claude-todo-icon]{flex:none;width:16px;height:16px;margin-top:2px;display:grid;place-items:center;color:var(--cs-ink-3);}
[data-claude-todo-row][data-status='in_progress'] [data-claude-todo-icon]{color:var(--cs-ink);}
[data-claude-todo-row][data-status='in_progress'] [data-claude-todo-icon] svg{animation:claude-todo-spin 1.4s linear infinite;}
[data-claude-todo-row][data-status='completed'] [data-claude-todo-icon]{color:var(--cs-ink-2);}}
@media (prefers-reduced-motion:reduce){${$H} [data-claude-todo-row][data-status='in_progress'] [data-claude-todo-icon] svg{animation:none;}}
${$H} :is([data-slot='aui_changed-files'],[data-slot='aui_artifact-card'],[data-slot='aui_markdown-alert']){border-color:transparent!important;border-radius:10px!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent)!important;}
${$H}{[data-slot='aui_assistant-message-content'],[data-slot='aui_assistant-message-content'] .aui-md,[data-slot='aui_assistant-message-content'] .aui-md :where(p,li,blockquote,table),[data-slot='aui_user-inline-text']{font-family:var(--font-sans,${SYSTEM_FONT})!important;font-weight:400!important;color:var(--cs-ink)!important;}
[data-slot='aui_assistant-message-content']{.aui-md li::marker{color:var(--cs-ink)!important;opacity:1!important;}
.aui-md,.aui-md :where(p,li,blockquote){line-height:1.4286!important;}
.aui-md > div{display:flex!important;flex-direction:column;gap:10px;}
.aui-md > div > *{min-width:0;margin-block:0!important;}
.aui-md :is(ul,ol){padding-left:20px!important;}
.aui-md li{margin-block:0!important;padding-left:0!important;}
.aui-md li + li,.aui-md li > :is(ul,ol){margin-top:6px!important;}
.aui-md :is(h1,h2,h3){font-weight:600!important;letter-spacing:-0.01em;color:var(--cs-ink)!important;}
.aui-md h1{font-size:1.14286em!important;line-height:1.25!important;}
.aui-md h2{font-size:1.07143em!important;line-height:1.33333!important;}
.aui-md h3{font-size:1em!important;}
.aui-md > div > h1{margin-block:12px -4px!important;}
.aui-md > div > h2{margin-block:10px -4px!important;}
.aui-md > div > h3{margin-block:7px -4px!important;}
.aui-md > div > :is(h1,h2,h3):first-child{margin-top:0!important;}
.aui-md :is(h4,h5,h6),.aui-md :is(strong,b){font-weight:500!important;}
.aui-md .aui-md-table{border:0!important;border-radius:0!important;}
.aui-md .aui-md-table > table{border-collapse:separate!important;border-spacing:2px!important;font-size:inherit!important;}
.aui-md .aui-md-table :is(thead,tr){border:0!important;background:transparent!important;}
.aui-md .aui-md-table :is(th,td){padding:8px!important;line-height:20px!important;border:0!important;border-radius:3px;vertical-align:top!important;color:var(--cs-ink)!important;}
.aui-md .aui-md-table th{background:color-mix(in srgb,var(--cs-ink) 10%,transparent);font-size:inherit!important;font-weight:500!important;}
.aui-md .aui-md-table td{background:color-mix(in srgb,var(--cs-ink) 5%,transparent);}
.aui-md .aui-md-table :not(pre) > code{background:transparent!important;}
.aui-md blockquote{display:flex!important;flex-direction:column;gap:10px;margin-inline:0!important;padding:0 0 0 8px!important;border:0!important;border-left:2px solid color-mix(in srgb,var(--cs-ink) 10%,transparent)!important;font-style:normal!important;quotes:none;}
.aui-md blockquote,.aui-md blockquote :is(p,li){color:var(--cs-ink-2)!important;}
.aui-md blockquote > *{margin-block:0!important;}
.aui-md hr{height:0;border:0!important;border-top:0.5px solid color-mix(in srgb,var(--cs-ink) 20%,transparent)!important;}
[data-slot='code-card']{border-radius:8px!important;}
[data-slot='code-card'] > button{top:5px!important;right:7px!important;opacity:1!important;}
[data-slot='code-card'][data-streaming='true'] > button{opacity:0!important;pointer-events:none;}}
[data-slot='aui_msg-actions']{transition:opacity 60ms cubic-bezier(0.32,0.72,0,1);}
:where(.group):hover [data-slot='aui_msg-actions'],[data-slot='aui_msg-actions']:focus-within{transition:opacity 120ms cubic-bezier(0.32,0.72,0,1) 100ms;}}
@media (prefers-reduced-motion:reduce){${$H} [data-slot='aui_msg-actions']{transition:none!important;}}
${$H}{[data-slot='aui_msg-actions']{.aui-message-actions-desktop{gap:0!important;}
.aui-message-actions-desktop button:not([data-slot='aui_msg-reactions']){display:inline-grid!important;width:20px!important;height:20px!important;border-radius:6px!important;place-items:center;opacity:1!important;color:var(--cs-ink-3)!important;}
.aui-message-actions-desktop button:not([data-slot='aui_msg-reactions']):is(:hover,:focus-visible):not(:disabled){color:var(--cs-ink)!important;}
.aui-message-actions-desktop button:not([data-slot='aui_msg-reactions']):disabled{opacity:0.5!important;}
.aui-message-actions-desktop button:not([data-slot='aui_msg-reactions']) svg{width:12px!important;height:12px!important;}}
.thread-jump-button{bottom:calc(var(--composer-measured-height) + 20px)!important;min-width:28px!important;height:28px!important;gap:6px!important;padding:0 4px!important;border:0!important;border-radius:8px!important;background:var(--cs-raised)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent),0 1px 2px color-mix(in srgb,black 5%,transparent)!important;color:var(--cs-ink-2)!important;animation:none!important;transform:translateX(-50%)!important;opacity:0;transition:opacity 150ms;}
.thread-jump-button[data-state='in']{opacity:1;}
.thread-jump-button:hover{color:var(--cs-ink)!important;}
.thread-jump-button > .codicon{font-size:20px!important;}
.thread-jump-button:not(.border-primary\\/40){width:28px!important;}
.thread-jump-button:not(.border-primary\\/40) > span{display:none!important;}
.thread-jump-button.border-primary\\/40{padding:0 8px!important;}
.thread-jump-button.border-primary\\/40::before{width:6px;height:6px;flex-shrink:0;border-radius:9999px;background:var(--cs-brand);content:'';}}
@media (prefers-reduced-motion:reduce){${$H} .thread-jump-button{transition:none;}}
@keyframes claude-think{0%,to{opacity:1;}
50%{opacity:0.75;}}
${$H} :is([data-slot='aui_turn-activity'],[data-slot='aui_response-loading'],[data-slot='aui_thinking-disclosure']) .shimmer{background:none!important;-webkit-background-clip:border-box!important;background-clip:border-box!important;-webkit-text-fill-color:currentColor!important;will-change:opacity;animation-name:claude-think!important;animation-duration:2s!important;animation-timing-function:ease-in-out!important;animation-delay:3s!important;animation-iteration-count:infinite!important;}
@media (prefers-reduced-motion:reduce){${$H} :is([data-slot='aui_turn-activity'],[data-slot='aui_response-loading'],[data-slot='aui_thinking-disclosure']) .shimmer{animation-name:none!important;}}
${$H}{[data-slot='aui_thinking-disclosure']{span[data-claude-think-phrase]{font-size:0!important;}
span[data-claude-think-phrase]::after{content:attr(data-claude-think-phrase);font-size:var(--conversation-tool-font-size,12px);}}
[data-streaming='true'] [data-slot='aui_thinking-disclosure'] span[data-claude-think-phrase]::after{font-size:11px;}}
@supports (animation-timeline:scroll()){@keyframes claude-edge-in{from{opacity:0;}to{opacity:1;}}
@keyframes claude-edge-out{from{opacity:1;}to{opacity:0;}}
${$H} [data-slot='aui_thread-viewport']::after,${$H}[data-claude-pinned-user-messages='off'] [data-slot='aui_thread-viewport']::before{position:sticky;z-index:30;display:block;pointer-events:none;content:'';opacity:0;animation-timing-function:linear;animation-fill-mode:both;animation-timeline:scroll(nearest y);}
${$H}[data-claude-pinned-user-messages='off'] [data-slot='aui_thread-viewport']::before{top:0;height:32px;margin-bottom:-32px;background:linear-gradient(to bottom,var(--cs-canvas) 0%,color-mix(in srgb,var(--cs-canvas) 85%,transparent) 13%,color-mix(in srgb,var(--cs-canvas) 50%,transparent) 40%,color-mix(in srgb,var(--cs-canvas) 15%,transparent) 70%,transparent);animation-name:claude-edge-in;animation-range:0px 32px;}
${$H} [data-slot='aui_thread-viewport']::after{bottom:var(--composer-surface-measured-height,0px);height:48px;margin-top:-48px;background:linear-gradient(to top,var(--cs-canvas) 0%,color-mix(in srgb,var(--cs-canvas) 85%,transparent) 13%,color-mix(in srgb,var(--cs-canvas) 50%,transparent) 40%,color-mix(in srgb,var(--cs-canvas) 15%,transparent) 70%,transparent);animation-name:claude-edge-out;animation-range:calc(100% - 48px) 100%;}}
${$H}{[data-slot='aui_user-message-root']{align-items:flex-end!important;}
[data-slot='aui_user-bubble-actions']{width:fit-content!important;min-width:0!important;max-width:85%!important;align-self:flex-end!important;}
[data-slot='aui_user-bubble-actions'] div.relative > div.absolute.bottom-2{right:100%!important;bottom:6px!important;margin-right:4px;background:transparent!important;}
[data-slot='aui_user-message-root']{.composer-human-message{width:100%!important;max-width:100%!important;border:0!important;border-radius:12px!important;background:var(--cs-bubble)!important;color:var(--cs-ink)!important;padding:12px 16px!important;text-align:left!important;}
.composer-human-message,:is([data-slot='aui_user-message-text'],[data-slot='aui_user-inline-text']){font-size:calc(15px * var(--chat-text-scale,1))!important;line-height:calc(20px * var(--chat-text-scale,1))!important;}}}
@keyframes claude-user-enter{0%{opacity:0;transform:scale(0.92) translateY(6px);}
to{opacity:1;transform:none;}}
${$H} [data-slot='aui_user-message-root'][data-claude-enter] .composer-human-message{transform-origin:right;animation:claude-user-enter 450ms cubic-bezier(0.34,1.3,0.64,1) both;}
@media (prefers-reduced-motion:reduce){${$H} [data-slot='aui_user-message-root'][data-claude-enter] .composer-human-message{animation:none;}}
${$H}{[data-slot='aui_turn-pair']{> [data-role='user'] + *:not([data-role]):has([data-slot='aui_embedded-images']){order:-1!important;width:100%!important;align-self:stretch!important;justify-content:flex-end!important;gap:8px!important;margin:0 0 calc(-1 * var(--conversation-turn-gap,12px) + 8px)!important;}
> [data-role='user'] + *:not([data-role]) [data-slot='aui_embedded-images']{display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;margin-top:0!important;gap:8px!important;}
> [data-role='user'] + *:not([data-role]) [data-slot='aui_embedded-images'] > [aria-hidden]{width:80px!important;height:80px!important;border-radius:10px!important;}
> [data-role='user'] + *:not([data-role])[data-claude-has~="slot-aui-directive-image-slot-aui-embedded-image"] :is([data-slot='aui_directive-image'],[data-slot='aui_embedded-image']){width:80px!important;height:80px!important;max-width:80px!important;max-height:80px!important;flex:0 0 80px!important;overflow:hidden!important;border:1px solid var(--cs-edge-soft)!important;border-radius:10px!important;padding:0!important;}
> [data-role='user'] + *:not([data-role])[data-claude-has~="slot-aui-directive-image-slot-aui-embedded-image"] :is([data-slot='aui_directive-image'],[data-slot='aui_embedded-image']) img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;display:block!important;box-sizing:border-box!important;padding:0!important;object-fit:cover!important;border:0!important;border-radius:inherit!important;}}
[data-slot='aui_user-message-root'] .composer-human-message [data-slot='aui_embedded-images']{justify-content:flex-end!important;gap:8px!important;}
[data-slot='aui_turn-pair'] > [data-role='user'] + *:not([data-role])[data-claude-has~="slot-aui-directive-image-slot-aui-embedded-image"] [data-slot='aui_embedded-images']{justify-content:flex-end!important;gap:8px!important;}
[data-slot='aui_user-message-root']{.composer-human-message [data-slot='aui_embedded-images'] :is([data-slot='aui_directive-image'],[data-slot='aui_embedded-image']){width:80px!important;height:80px!important;max-width:80px!important;max-height:80px!important;overflow:hidden!important;border:1px solid var(--cs-edge-soft)!important;border-radius:10px!important;padding:0!important;}
.composer-human-message [data-slot='aui_embedded-images'] :is([data-slot='aui_directive-image'],[data-slot='aui_embedded-image']) img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;border-radius:inherit!important;}}
[data-slot='composer-attachments']{gap:12px!important;.group\\/attachment[data-claude-has~="child-button-first-child-span-first-child-is-img-svg"] > button:first-child{box-sizing:border-box!important;width:120px!important;height:120px!important;max-width:120px!important;padding:0!important;align-items:stretch!important;gap:0!important;border:0.8px solid color-mix(in srgb,var(--cs-ink) 18%,transparent)!important;border-radius:9px!important;overflow:hidden!important;}
.group\\/attachment[data-claude-has~="child-button-first-child-span-first-child-is-img-svg"] > button:first-child > span:first-child{width:100%!important;height:100%!important;min-width:0!important;border:0!important;border-radius:inherit!important;}
.group\\/attachment[data-claude-has~="child-button-first-child-span-first-child-is-img-svg"] > button:first-child > span:last-child{display:none!important;}
.group\\/attachment[data-claude-has~="child-button-first-child-img"] > button:first-child img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;border-radius:inherit!important;}
.group\\/attachment:not([data-claude-has~="child-button-first-child-span-first-child-is-img-svg"]) > button:first-child{box-sizing:border-box!important;width:120px!important;height:120px!important;max-width:120px!important;padding:10px!important;flex-direction:column!important;align-items:flex-start!important;justify-content:space-between!important;gap:4px!important;border:0.8px solid color-mix(in srgb,var(--cs-ink) 18%,transparent)!important;border-radius:12px!important;background:transparent!important;box-shadow:none!important;overflow:hidden!important;}
.group\\/attachment:not([data-claude-has~="child-button-first-child-span-first-child-is-img-svg"]) > button:first-child:hover:not(:disabled){background:var(--cs-quiet-hover)!important;}
.group\\/attachment:not([data-claude-has~="child-button-first-child-span-first-child-is-img-svg"]) > button:first-child > span:last-child{order:-1;width:100%;}
.group\\/attachment:not([data-claude-has~="child-button-first-child-span-first-child-is-img-svg"]) > button:first-child > span:last-child > span:first-child{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:4;white-space:normal!important;overflow-wrap:anywhere;font-size:13px!important;line-height:18px!important;font-weight:400!important;color:var(--cs-ink)!important;}
.group\\/attachment:not([data-claude-has~="child-button-first-child-span-first-child-is-img-svg"]) > button:first-child > span:last-child > span:nth-child(2){margin-top:2px;font-size:12px!important;line-height:16px!important;}
.group\\/attachment:not([data-claude-has~="child-button-first-child-span-first-child-is-img-svg"]) > button:first-child > span:last-child > span:nth-child(2):not([class*='text-destructive']){color:var(--cs-ink-2)!important;}
.group\\/attachment > button:nth-child(2){transform:scale(2)!important;transform-origin:center!important;z-index:2;}}
[data-claude-image-marker='true']{display:none!important;}
[data-slot='aui_user-message-root'] .sticky-human-clamp{max-height:none!important;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important;}
[data-slot='aui_user-message-root'][data-claude-long-user='true'] .composer-human-message{padding-bottom:38px!important;}
[data-slot='aui_user-message-root'][data-claude-long-user='true']:not([data-claude-user-expanded='true']){.sticky-human-clamp{position:relative;min-height:calc(100px * var(--chat-text-scale,1));max-height:calc(100px * var(--chat-text-scale,1))!important;overflow:hidden!important;}
.sticky-human-clamp > *{clip-path:inset(0 0 calc(100% - 80px * var(--chat-text-scale,1)) 0);}
.sticky-human-clamp::after{position:absolute;right:0;bottom:0;left:0;height:calc(20px * var(--chat-text-scale,1));background:transparent;color:var(--cs-ink);content:'...';font:inherit;line-height:calc(20px * var(--chat-text-scale,1));}}
[data-claude-user-expand]{position:absolute;bottom:8px;left:16px;z-index:11;display:inline-flex;min-height:22px;align-items:center;gap:7px;padding:0;border:0;background:transparent;color:color-mix(in srgb,var(--cs-ink) 66%,transparent);cursor:pointer;font:inherit;line-height:22px;}
[data-claude-user-expand]:hover{color:color-mix(in srgb,var(--cs-ink) 86%,transparent);}
[data-claude-user-chevron]{width:8px;height:8px;margin-top:-4px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);}
[data-claude-user-expand][aria-expanded='true'] [data-claude-user-chevron]{margin-top:4px;transform:rotate(225deg);}}
@media (max-width:720px){${$H} [data-slot='aui_user-bubble-actions']{max-width:88%!important;}}
${$H}{[data-slot='aui_edit-composer-root']{.composer-human-message-container{border-radius:17px!important;background:transparent!important;}
.composer-human-message{width:100%!important;max-width:100%!important;padding:8px 12px!important;border:1px solid var(--cs-edge)!important;border-radius:17px!important;background:var(--cs-bubble)!important;color:var(--cs-ink)!important;box-shadow:none!important;}
[data-slot='composer-rich-input']{min-height:44px!important;padding:0 30px 0 0!important;background:transparent!important;color:var(--cs-ink)!important;caret-color:var(--cs-ink)!important;font-family:var(--font-sans,${SYSTEM_FONT})!important;font-weight:400!important;}
.composer-human-message > button:last-child{right:8px!important;bottom:8px!important;width:28px!important;height:28px!important;min-width:28px!important;border:0!important;border-radius:9999px!important;background:var(--cs-brand)!important;color:var(--cs-on-brand)!important;}}
[data-streaming='true']{[data-slot='aui_thinking-disclosure']{font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:calc(11px * var(--chat-text-scale,1))!important;line-height:calc(16.5px * var(--chat-text-scale,1))!important;font-weight:400!important;color:color-mix(in srgb,var(--cs-ink) 54%,transparent)!important;}
[data-slot='aui_thinking-disclosure'] :where(button,span){font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:calc(11px * var(--chat-text-scale,1))!important;line-height:calc(16.5px * var(--chat-text-scale,1))!important;font-weight:400!important;}
[data-slot='aui_reasoning-text'],[data-slot='aui_reasoning-text'] .aui-md,[data-slot='aui_reasoning-text'] .aui-md :where(p,li,blockquote){font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:calc(12px * var(--chat-text-scale,1))!important;line-height:calc(15px * var(--chat-text-scale,1))!important;font-weight:400!important;color:color-mix(in srgb,var(--cs-ink) 60%,transparent)!important;}}
[data-tree-group='grp-sessions'],[data-slot='sidebar'],[data-slot='sidebar-content'],[data-slot='sidebar-group'],[data-slot='sidebar-group-content']{background:var(--cs-rail)!important;}
[data-slot='sidebar']{--ui-row-open-background: transparent;.row-hover[class*='ui-row-active-background'],[data-active='true'],[aria-current='true']{border:0!important;border-radius:8px!important;outline:0!important;background:var(--cs-rail-active)!important;box-shadow:none!important;}
.row-hover:hover:not([class*='ui-row-active-background']):not([data-active='true']):not([aria-current='true']){background:var(--cs-rail-hover)!important;}}
[data-tree-group='grp-sessions']{button[aria-label][class~='w-full'][class~='text-left'][class~='hover:bg-(--chrome-action-hover)']{border-radius:8px!important;}
button[aria-label][class~='w-full'][class~='text-left'][class~='hover:bg-(--chrome-action-hover)']:hover{background:var(--cs-rail-hover)!important;}
button[aria-label][class~='w-full'][class~='text-left'][class~='hover:bg-(--chrome-action-hover)'][class~='bg-(--ui-row-active-background)']{background:var(--cs-rail-active)!important;}}
[data-tree-split]{> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div:has(> [data-tree-group='grp-main'])::before{content:'';position:absolute;top:0;left:0;width:16px;height:16px;background:var(--ui-sidebar-surface-background);pointer-events:none;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [data-tree-group='grp-main']{border-top-left-radius:16px!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [data-tree-group='grp-main']:has(> [data-panel-header]){background:var(--ui-sidebar-surface-background)!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [data-tree-group='grp-main'] > [data-panel-header] + div{border-top-left-radius:0!important;background:var(--ui-editor-surface-background)!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div:has(> [data-tree-group='grp-main'] > [data-panel-header])::before{content:none!important;width:0!important;height:0!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [data-tree-group='grp-main']:has(> [data-panel-header]){border-top-left-radius:0!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'] > span{opacity:0!important;}}
[data-tree-group='grp-sessions'] [data-zone-tabstrip='grp-sessions'] [role='tab'][data-tree-tab]{border-left-color:transparent!important;}
[data-tree-group='grp-main'][data-claude-has~="chat-surface"] > [data-panel-header]:not([data-claude-has~="zone-tabstrip"]){position:absolute!important;inset:0 0 auto!important;height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;z-index:30;background:transparent!important;border:0!important;box-shadow:none!important;pointer-events:none;}
[data-tree-group='grp-main'] > [data-panel-header]:not([data-claude-has~="zone-tabstrip"]) > [data-window-drag-handle]{pointer-events:auto;}}
${$T}{[data-tree-group='grp-main'] > [data-panel-header]::after{content:'';position:absolute;left:0;right:0;bottom:0;z-index:2;height:1px;background:var(--cs-card-edge,var(--cs-edge-soft,var(--ui-stroke-quaternary)));pointer-events:none;}
[data-tree-group='grp-main'][data-claude-ascii-host] > [data-panel-header]::after{content:none;}}
${$H}{[data-tree-group='grp-sessions']{[data-zone-tabstrip='grp-sessions']{height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;box-sizing:border-box!important;padding-block:var(--cs-bar-padding-top) var(--cs-bar-padding-bottom)!important;}
[data-zone-tabstrip='grp-sessions'] > [role='tablist']{align-items:center!important;}
[data-zone-tabstrip='grp-sessions'] [role='tab'][data-tree-tab]{height:var(--cs-app-switch-segment-height)!important;min-height:var(--cs-app-switch-segment-height)!important;}
[data-zone-tabstrip='grp-sessions'] > button:has(> .codicon-chevron-down){display:none!important;}}
[data-slot='sidebar']{[class~='group/section-label'] > span > .dither{display:none!important;}
[class~='group/section-label'] > span:first-child{color:var(--cs-rail-muted)!important;}
[class~='group/section-label'] > span:first-child,[class~='group/section-label'] > span:first-child > span:last-child{font-family:var(--font-sans,${SYSTEM_FONT})!important;}}
[data-slot='sidebar-menu-button']{font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:14px!important;line-height:21px!important;font-weight:400!important;letter-spacing:normal!important;text-transform:none!important;}
[data-slot='sidebar'] span[class*='text-[0.8125rem]']{font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:14px!important;line-height:21px!important;font-weight:400!important;letter-spacing:normal!important;text-transform:none!important;}
[data-slot='sidebar'] .row-hover span[class*='text-[0.8125rem]'],[data-slot='sidebar-menu-button']{color:var(--cs-rail-label)!important;}
[data-slot='sidebar'] .row-hover:is(:hover,[data-active='true'],[aria-current='true'],[class*='ui-row-active-background']) span[class*='text-[0.8125rem]']{color:var(--cs-ink)!important;}
[data-slot='sidebar-menu-button'] > :is(svg,.codicon):not([style*='color']){color:var(--cs-rail-muted)!important;}
[data-slot='sidebar']{.row-hover span[aria-hidden='true'][class~='size-1'][class*='bg-(--ui-text-quaternary)']:not([style*='background-color']){display:none!important;}
.row-hover[data-working='true'] > .arc-border{display:none!important;}
.row-hover [role='status'][class*='bg-(--ui-accent)']{background:var(--cs-ink-3)!important;box-shadow:none!important;animation:claude-dot-blink 1.2s ease-in-out infinite;}}}
@keyframes claude-dot-blink{0%,100%{opacity:.3;}
50%{opacity:1;}}
@media (prefers-reduced-motion:reduce){${$H} [data-slot='sidebar'] .row-hover [role='status'][class*='bg-(--ui-accent)']{animation:none;}}
${$H}[data-hermes-theme='claude-chat'] [data-slot='sidebar'] .row-hover [role='status'][class*='bg-amber-500']{background:var(--cs-status-awaiting)!important;}
${$H}[data-hermes-theme='claude-chat'] [data-slot='sidebar'] .row-hover [role='status'][class*='bg-(--ui-success)']{background:var(--cs-status-ready)!important;}
${$H}{[data-claude-history-rail]{left:11.2px!important;right:auto!important;width:25.2px!important;align-items:flex-start!important;zoom:calc(10 / 7);transform:translateY(-50%)!important;transform-origin:center!important;max-height:calc(min(60vh,360px,var(--cs-history-rail-height,360px)) * .7);}
[data-session-anchor]:has([data-slot='thread-timeline']){container-type:inline-size;container-name:claude-history-pane;}}
@container claude-history-pane (max-width:862px){${$H} [data-claude-history-rail]{display:none!important;}}
${$H}{[data-claude-history-rail]{[data-slot='thread-timeline-ticks']{align-items:flex-start!important;width:25.2px!important;max-height:min(60vh,360px,var(--cs-history-rail-height,360px));overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;padding:0!important;}
[data-slot='thread-timeline-ticks'] > .thread-timeline-track{width:25.2px!important;position:relative!important;}
[data-slot='thread-timeline-ticks'] > .thread-timeline-track button.thread-timeline-tick{width:25.2px!important;justify-content:flex-start!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;cursor:pointer;}
[data-slot='thread-timeline-ticks'] > .thread-timeline-track button.thread-timeline-tick > [data-slot='timeline-bar']{width:calc(var(--cs-history-tick-width,6px) * .7)!important;height:1.4px!important;flex:none!important;border-radius:0!important;background:color-mix(in srgb,var(--cs-ink) 19.148936%,var(--cs-canvas))!important;background-image:none!important;opacity:1!important;transition:width 140ms cubic-bezier(.2,.8,.2,1),opacity 140ms ease!important;}}
[data-claude-history-rail][data-claude-history-open] [data-slot='thread-timeline-ticks'] > .thread-timeline-track button.thread-timeline-tick > [data-slot='timeline-bar']{transition:none!important;}
[data-claude-history-rail]:not([data-claude-history-open]) [data-slot='thread-timeline-ticks'] > .thread-timeline-track button.thread-timeline-tick[aria-current='location'] > [data-slot='timeline-bar']{background:color-mix(in srgb,var(--cs-ink) 60%,var(--cs-canvas))!important;}
[data-claude-history-rail]{[data-slot='thread-timeline-ticks'] > .thread-timeline-track button.thread-timeline-tick[data-claude-history-hover] > [data-slot='timeline-bar']{background:var(--cs-ink)!important;}
[data-slot='thread-timeline-popover']{display:none!important;}}
[data-slot='tooltip-content'][data-claude-history-native-tip]{visibility:hidden!important;}
[data-claude-history-preview]{position:absolute;z-index:50;box-sizing:border-box;overflow:hidden;padding:10px 8px;border:1px solid color-mix(in srgb,var(--cs-ink) 12%,transparent);border-radius:12px;background:var(--cs-raised);color:var(--cs-ink);box-shadow:var(--cs-pop-shadow);font-family:var(--font-sans,${SYSTEM_FONT});font-size:13px;line-height:18px;text-align:left;overflow-wrap:anywhere;-webkit-app-region:no-drag;}
[data-claude-history-preview][hidden]{display:none!important;}
[data-claude-history-question],[data-claude-history-answer]{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;-webkit-line-clamp:2;}
[data-claude-history-question]{font-weight:500;}
[data-claude-history-answer]{-webkit-line-clamp:4;margin-top:8px;color:var(--cs-ink-2);font-weight:400;p{margin:0 0 8px;}
p:last-child{margin-bottom:0;}
strong{font-weight:600;}}}
@media (prefers-reduced-motion:reduce){${$H} [data-claude-history-rail] [data-slot='thread-timeline-ticks'] .thread-timeline-tick > [data-slot='timeline-bar']{transition:none!important;}}
${$H}{[data-slot='aui_thread-viewport']{scrollbar-gutter:stable both-edges;[data-slot='code-card'] :is(pre,code){white-space:pre-wrap!important;overflow-wrap:anywhere;}}
[data-slot='tool-block'] [aria-label='Running'],[data-slot='tool-block'] span[class*='tabular-nums']{color:var(--cs-ink)!important;opacity:0.70!important;}
[data-slot='tool-block'][data-file-edit][data-tool-open]{--cs-diff-card-surface: color-mix(in srgb, var(--cs-raised) 50%, transparent);--cs-diff-line-mix: 80%;--cs-diff-num-mix: 85%;--cs-diff-add-surface: color-mix(
    in srgb,
    var(--cs-diff-card-surface) var(--cs-diff-line-mix),
    var(--ui-diff-add-border)
  );--cs-diff-remove-surface: color-mix(
    in srgb,
    var(--cs-diff-card-surface) var(--cs-diff-line-mix),
    var(--ui-diff-remove-border)
  );--cs-diff-band: color-mix(in srgb, var(--cs-diff-card-surface) 85%, white);background:var(--cs-diff-card-surface)!important;border-color:transparent!important;border-radius:8px!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent)!important;}}
${$H}[data-hermes-mode='light'] [data-slot='tool-block'][data-file-edit][data-tool-open]{--cs-diff-line-mix: 88%;--cs-diff-num-mix: 91%;--cs-diff-band: color-mix(in srgb, var(--cs-diff-card-surface) 96%, black);}
${$H} [data-slot='tool-block'][data-file-edit][data-tool-open] > div:first-child{padding:6px 8px!important;border-bottom:0!important;}
${$T}{[data-slot='tool-block'][data-file-edit][data-tool-open]{> div:first-child button[aria-expanded] .whitespace-nowrap{font-size:12px!important;line-height:15px!important;color:var(--cs-ink-2);}
> div:first-child button[aria-expanded]:hover .whitespace-nowrap{text-decoration:underline;text-underline-offset:3px;}}}
${$H}{[data-slot='tool-block'][data-file-edit][data-tool-open]{[data-slot='file-diff-panel']{background:transparent!important;color:var(--cs-ink-2)!important;font-size:12px!important;line-height:17px!important;padding-top:4px!important;padding-bottom:4px!important;max-height:400px!important;overflow-x:hidden!important;}
[data-slot='file-diff-panel']{--cs-diff-gutter: 0px;}
[data-slot='file-diff-panel'][data-claude-diff-numbered]{--cs-diff-gutter: calc(max(3ch, var(--cs-ln-width, 3ch)) + 3ch + 2px);}
[data-slot='file-diff-panel'] span[class*='border-l-2']{position:relative;min-height:17px!important;min-width:0!important;border-left:0!important;line-height:17px!important;padding:0 1ch 0 calc(var(--cs-diff-gutter) + 2ch)!important;white-space:pre-wrap!important;overflow-wrap:anywhere;}
[data-slot='file-diff-panel'] :is(pre,code){min-width:0!important;max-width:100%;grid-template-columns:minmax(0,1fr);}
[data-slot='file-diff-panel'][data-claude-diff-numbered] span[data-claude-ln]::before{content:attr(data-claude-ln);position:absolute;top:0;bottom:0;left:0;box-sizing:border-box;width:calc(var(--cs-diff-gutter) - 2px);padding:0 1ch 0 2ch;text-align:right;color:var(--cs-ink-3,var(--ui-text-tertiary));user-select:none;}
[data-slot='file-diff-panel'] span:is([class*='border-(--ui-diff-add-border)'],[class*='border-(--ui-diff-remove-border)'])::after{position:absolute;top:0;left:var(--cs-diff-gutter);width:1ch;user-select:none;}
[data-slot='file-diff-panel'] span[class*='border-(--ui-diff-add-border)']{background:var(--cs-diff-add-surface)!important;color:var(--cs-ink-2)!important;}
[data-slot='file-diff-panel'] span[class*='border-(--ui-diff-add-border)']::after{content:'+';color:var(--ui-diff-add-border);}
[data-slot='file-diff-panel'] span[class*='border-(--ui-diff-add-border)'][data-claude-ln]::before{color:var(--ui-diff-add-border);background:color-mix(in srgb,var(--cs-diff-card-surface) var(--cs-diff-num-mix),var(--ui-diff-add-border));}
[data-slot='file-diff-panel'] span[class*='border-(--ui-diff-remove-border)']{background:var(--cs-diff-remove-surface)!important;color:var(--cs-ink-2)!important;}
[data-slot='file-diff-panel'] span[class*='border-(--ui-diff-remove-border)']::after{content:'-';color:var(--ui-diff-remove-border);}
[data-slot='file-diff-panel'] span[class*='border-(--ui-diff-remove-border)'][data-claude-ln]::before{color:var(--ui-diff-remove-border);background:color-mix(in srgb,var(--cs-diff-card-surface) var(--cs-diff-num-mix),var(--ui-diff-remove-border));}
[data-slot='file-diff-panel'][data-claude-diff-numbered] span[data-claude-ln='']{height:4px!important;min-height:0!important;margin:0;overflow:hidden;font-size:0;line-height:0!important;background:var(--cs-diff-band)!important;}
[data-slot='file-diff-panel'][data-claude-diff-numbered] span[data-claude-ln='']::before{content:none;}}}
@keyframes claude-compaction-spin{to{transform:rotate(360deg);}}
${$H}{[data-slot='aui_response-loading'][aria-label='Summarizing thread']{width:fit-content!important;max-width:min(100%,44rem)!important;display:flex!important;align-self:center!important;align-items:center!important;gap:7px!important;margin:4px auto 8px!important;padding:4px 8px!important;border:1px solid var(--cs-edge-soft)!important;border-radius:10px!important;background:var(--cs-bubble)!important;color:color-mix(in srgb,var(--cs-ink) 58%,transparent)!important;font-size:12px!important;line-height:20px!important;.dither{width:12px!important;height:12px!important;flex:0 0 12px!important;border:1.5px solid color-mix(in srgb,var(--cs-ink) 22%,transparent)!important;border-right-color:color-mix(in srgb,var(--cs-ink) 72%,transparent)!important;border-radius:999px!important;background:transparent!important;color:transparent!important;animation:claude-compaction-spin 800ms linear infinite!important;}
.shimmer{color:inherit!important;}}
[data-tool-group],[data-tool-group] .tool-group-scroll{max-height:none!important;overflow:visible!important;scrollbar-width:none!important;-webkit-mask-image:none!important;mask-image:none!important;}
.coding-status-bar{display:none!important;}}
${$H}[data-claude-composer-width='claude'] [data-slot='composer-dock']:not([data-popped-out]),${$H}[data-claude-composer-width='claude-wide'] [data-slot='composer-dock']:not([data-popped-out]),${$H}[data-claude-composer-width='claude-wider'] [data-slot='composer-dock']:not([data-popped-out]){width:calc(min(var(--composer-width),calc(100% - 2rem)) + 10px)!important;max-width:calc(100% - 22px)!important;}
${$H}{[data-slot='composer-surface']{min-height:98px!important;border:0.5px solid var(--cs-edge-soft)!important;background:var(--cs-card)!important;box-shadow:var(--shadow-nous)!important;backdrop-filter:none!important;overflow:hidden!important;}
[data-slot='composer-surface'] > [aria-hidden]{backdrop-filter:none!important;}
[data-slot='composer-root'] > .pointer-events-none.absolute.inset-0{background:transparent!important;}
[data-slot='composer-fade']{--cs-playback-edge-gap: 12px;padding:11px 7px 7px!important;gap:0!important;}
[data-slot='composer-surface']:has([data-claude-playback-floating='true']),[data-slot='composer-fade']:has(> [data-claude-playback-floating='true']){overflow:visible!important;}
[data-slot='composer-fade'] > div:last-child{grid-template-columns:auto 1fr auto!important;grid-template-areas:"input input input" "menu . controls"!important;align-items:center!important;column-gap:5px!important;}
[data-claude-edit-banner='true']{min-height:32px!important;gap:8px!important;padding:3px 4px 3px 10px!important;border:1px solid var(--cs-edge-soft)!important;border-radius:10px!important;background:var(--ui-bg-tertiary)!important;box-shadow:none!important;> div:first-child{color:color-mix(in srgb,var(--cs-ink) 56%,transparent)!important;font-size:12px!important;line-height:18px!important;font-weight:400!important;}
> div:last-child{gap:4px!important;}
button{height:26px!important;min-height:26px!important;padding:0 8px!important;border:0!important;border-radius:8px!important;background:transparent!important;color:color-mix(in srgb,var(--cs-ink) 66%,transparent)!important;font-size:11px!important;line-height:16px!important;font-weight:400!important;}
button:last-child{padding:0 10px!important;border-radius:999px!important;background:var(--cs-brand)!important;color:var(--cs-on-brand)!important;}}
[data-slot='composer-rich-input']{padding:0!important;font-family:var(--font-sans,${SYSTEM_FONT})!important;font-weight:400!important;}
[data-slot='composer-surface'][data-claude-bash-mode='true'] :is([data-slot='composer-rich-input'],textarea){font-family:var(--font-mono,ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace)!important;font-size:13px!important;}
[data-slot='composer-fade']{> [data-slot='composer-attachments']{padding:0 4px!important;margin-bottom:4px!important;}
> div:last-child > div:has(> [data-slot='composer-rich-input']),> div:last-child > div:has(> div > [data-slot='composer-rich-input']){padding-inline:4px!important;}
> div:last-child > div:has(button > .codicon-add){translate:none!important;transform:none!important;align-self:center!important;}}
[data-slot='composer-surface'] [data-slot='composer-rich-input']{min-height:50px!important;max-height:288.64px!important;padding-top:2px!important;color:var(--cs-ink)!important;}}
${$H}[data-hermes-theme='claude-chat'][data-hermes-mode='dark'] [data-slot='composer-surface'] [data-slot='composer-rich-input']:is(:empty,[data-empty])::before{color:color-mix(in srgb,var(--cs-ink) 24%,var(--cs-card))!important;}
@supports (animation-timeline:scroll(self block)){@keyframes claude-composer-scroll-edge{from{mask-image:linear-gradient(to bottom,black,black);}
to{mask-image:linear-gradient(to bottom,transparent,black 16px);}}
${$H} [data-slot='composer-surface'] [data-slot='composer-rich-input'][data-claude-composer-overflow]{animation:claude-composer-scroll-edge 1s steps(1,end) both;animation-timeline:scroll(self block);animation-range:0px 1px;}}
${$H}{[data-slot='composer-surface']{button[aria-label='Voice dictation'],button[aria-label='Send']{width:28px!important;height:28px!important;min-width:28px!important;border-radius:8px!important;padding:0!important;}
button[data-tour='model-pill']{min-height:28px!important;border-radius:8px!important;padding:0 8px!important;color:color-mix(in srgb,var(--cs-ink) 66%,transparent)!important;background:transparent!important;}
button[data-tour='model-pill'][data-state='open']{background:var(--cs-pressed)!important;color:var(--cs-ink)!important;}
button:has(> .codicon-add){position:relative;width:28px!important;height:28px!important;min-width:28px!important;padding:0!important;color:var(--dt-foreground,var(--cs-ink))!important;}
button > .codicon-add{visibility:hidden;}
button:has(> .codicon-add)::before,button:has(> .codicon-add)::after{content:'';position:absolute;top:50%;left:50%;width:13px;height:1.5px;border-radius:1px;background:currentColor;transform:translate(-50%,-50%);pointer-events:none;}
button:has(> .codicon-add)::after{width:1.5px;height:13px;}
button[aria-label='Voice dictation'] > *,button[aria-label='Send'] > *{display:none!important;}
button[aria-label='Voice dictation']::before,button[aria-label='Send']::before{content:'';display:block;width:20px;height:20px;background:currentColor;mask-repeat:no-repeat;mask-position:center;mask-size:contain;}
button[aria-label='Voice dictation']::before{width:16px;height:16px;mask-image:${MIC_MASK};}
button[aria-label='Voice dictation']{color:color-mix(in srgb,var(--cs-ink) 84%,var(--cs-composer-bg))!important;}
button:is([aria-label='Stop dictation'],[aria-label='Transcribing dictation']){width:28px!important;height:28px!important;min-width:28px!important;padding:0!important;border-radius:8px!important;background:transparent!important;color:var(--cs-ink)!important;box-shadow:none!important;}
button:is([aria-label='Stop dictation'],[aria-label='Transcribing dictation']) svg{width:14px!important;height:14px!important;}}
[data-slot='composer-surface'] [role='status'][aria-live='polite']:has(> button),[data-slot='composer-fade'] > [role='status'][aria-live='polite']:not(:has(> button)){height:28px;margin-bottom:var(--cs-playback-edge-gap);gap:6px!important;padding:0 4px!important;border:0!important;border-radius:8px!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:12px!important;line-height:18px!important;}
[data-slot='composer-dock']:has([data-claude-playback-floating='true']){padding-top:40px!important;}
[data-slot='composer-dock']:has([data-claude-audio-dictation='true']):has([data-claude-audio-playback='true']){padding-top:80px!important;}
[data-slot='composer-fade'] > [data-claude-playback-floating='true']{position:absolute!important;top:var(--cs-audio-lane-top,calc(-28px - var(--cs-playback-edge-gap)))!important;right:15px!important;left:15px!important;width:auto!important;margin:0!important;z-index:6;}
[data-slot='composer-fade'][data-claude-has~="child-claude-audio-dictation-true"][data-claude-has~="child-claude-audio-playback-true"] > [data-claude-audio-playback='true']{top:calc(var(--cs-audio-lane-top) + 40px)!important;}
[data-slot='composer-surface'] [role='status'][aria-live='polite'][data-claude-has~="child-button"] > div:first-child,[data-slot='composer-fade'] > [role='status'][aria-live='polite']:not([data-claude-has~="child-button"]) > div:first-child{width:18px!important;height:18px!important;flex:0 0 18px!important;border-radius:5px!important;background:transparent!important;}
[data-slot='composer-surface'] [role='status'][aria-live='polite'][data-claude-has~="child-button"] > div:first-child svg,[data-slot='composer-fade'] > [role='status'][aria-live='polite']:not([data-claude-has~="child-button"]) > div:first-child svg{width:14px!important;height:14px!important;}
[data-slot='composer-surface'] [role='status'][aria-live='polite'][data-claude-has~="child-button"] > div:nth-child(2),[data-slot='composer-fade'] > [role='status'][aria-live='polite']:not([data-claude-has~="child-button"]) > div:nth-child(2){gap:6px!important;}
[data-slot='composer-surface'] [role='status'][aria-live='polite'][data-claude-has~="child-button"] > div:nth-child(2) > span,[data-slot='composer-fade'] > [role='status'][aria-live='polite']:not([data-claude-has~="child-button"]) > div:nth-child(2) > span{color:inherit!important;font-size:12px!important;line-height:18px!important;font-weight:400!important;}
[data-slot='composer-surface']{[role='status'][aria-live='polite'][data-claude-has~="child-button"] canvas{width:56px!important;height:12px!important;opacity:0.72!important;}
[role='status'][aria-live='polite'][data-claude-has~="child-button"] > button{height:24px!important;min-height:24px!important;gap:4px!important;padding:0 7px!important;border:0!important;border-radius:7px!important;background:transparent!important;font-size:11px!important;line-height:16px!important;font-weight:400!important;}
[role='status'][aria-live='polite'][data-claude-has~="child-button"] > button svg{width:12px!important;height:12px!important;}}
[data-slot='composer-surface'] [role='status'][aria-live='polite']:has(> button),[data-slot='composer-fade'] > [role='status'][aria-live='polite']:not(:has(> button)){color:var(--cs-ink-2)!important;}
[data-slot='composer-surface']{[role='status'][aria-live='polite'][data-claude-has~="child-button"] canvas{color:var(--cs-ink-3)!important;}
[role='status'][aria-live='polite'][data-claude-has~="child-button"] > button:hover{background:var(--cs-hover)!important;color:var(--cs-ink)!important;}}}
@keyframes claude-playback-enter{from{opacity:0;transform:translateY(6px);}
to{opacity:1;transform:translateY(0);}}
@keyframes claude-playback-exit{from{opacity:1;transform:translateY(0);}
to{opacity:0;transform:translateY(6px);}}
${$H}{[data-slot='composer-surface']{[data-claude-playback-enter='true']{min-height:0!important;overflow:hidden!important;contain:paint!important;will-change:transform,opacity;animation:claude-playback-enter 240ms cubic-bezier(0.22,1,0.36,1) both!important;}
[data-claude-playback-exit='true']{min-height:0!important;overflow:hidden!important;pointer-events:none!important;user-select:none!important;contain:paint!important;will-change:transform,opacity;animation:claude-playback-exit 240ms cubic-bezier(0.22,1,0.36,1) both!important;}
[data-claude-playback-hold='true']{pointer-events:none!important;user-select:none!important;}}}
${$H}{.aui-md{table{font-size:calc(13px * var(--chat-text-scale,1))!important;line-height:calc(19.5px * var(--chat-text-scale,1))!important;}
.aui-md-table{max-width:100%!important;overflow-x:auto!important;}}
[data-claude-history-preview]{font-size:calc(13px * var(--chat-text-scale,1));line-height:calc(18px * var(--chat-text-scale,1));}
[data-slot='clarify-inline']{border-radius:12px!important;border:0!important;background:var(--cs-card)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent),0 1px 2px color-mix(in srgb,var(--cs-ink) 5%,transparent)!important;font-family:var(--font-sans,${SYSTEM_FONT})!important;[data-choice]{min-height:40px;border-radius:8px!important;}
[data-choice]:hover{background:var(--cs-hover)!important;}}
[data-slot='tool-approval-card']{border-radius:12px!important;border:0!important;background:var(--cs-card)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cs-ink) 10%,transparent),0 1px 2px color-mix(in srgb,var(--cs-ink) 5%,transparent)!important;}
.aui-error-card[data-slot='aui_error-card']{border-radius:10px!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dt-destructive,currentColor) 26%,transparent)!important;}
.fc-queued-card{border-radius:10px!important;border-color:var(--cs-edge-soft)!important;background:var(--cs-card)!important;}
[data-slot='bots-roster'] button[data-roster-key]{min-height:32px;border-radius:8px!important;}
[data-room-message='user']{border-radius:12px!important;background:var(--cs-bubble)!important;color:var(--cs-ink)!important;}
[data-slot='room-composer-surface']{border-radius:14px!important;border:1px solid var(--cs-composer-edge)!important;background:var(--cs-composer-bg)!important;}
[data-slot='connector-row-card']{border-radius:10px!important;border-color:var(--cs-edge-soft)!important;}}
${$H}[dir='rtl']{[data-slot='sidebar']{[class~='row-hover'] [data-slot='row-button'] .hover-marquee{-webkit-mask-image:linear-gradient(to left,black calc(100% - 12px),transparent);mask-image:linear-gradient(to left,black calc(100% - 12px),transparent);}
[class~='row-hover']:is(:hover,:focus-within) [data-slot='row-button'] .hover-marquee{-webkit-mask-image:linear-gradient(to left,black calc(100% - 36px),transparent calc(100% - 12px));mask-image:linear-gradient(to left,black calc(100% - 36px),transparent calc(100% - 12px));}
[class~='row-hover'] [data-reorder-handle]{left:auto;right:-1px;}
[class~='row-hover'][data-claude-has~="reorder-live"] [data-reorder-handle]{right:auto;left:8px;}
[class~='row-hover'][data-claude-has~="reorder-live"] [data-slot='row-button'] [data-slot='tooltip-trigger']{padding-right:0!important;padding-left:16px!important;}}
[data-claude-nav-more-button],[data-claude-account-row],[data-claude-account-item],[data-claude-history-preview],.composer-human-message{text-align:start!important;}
.aui-md{ul,ol{padding-left:0!important;padding-right:20px!important;}
blockquote{padding:0 8px 0 0!important;border-left:0!important;border-right:2px solid var(--cs-edge-strong)!important;}
[data-slot='code-card'] > button{right:auto!important;left:7px!important;}}
[data-slot='aui_user-message-root'][data-claude-enter] .composer-human-message{transform-origin:left;}
[data-slot='aui_user-message-root'] > div > [class*='opacity-0']{right:auto!important;left:100%!important;margin-right:0!important;margin-left:4px!important;}
[data-slot='aui_user-message-root'] [data-claude-user-expand]{left:auto!important;right:16px!important;}
[data-slot='aui_edit-composer-root'] textarea{padding-right:0!important;padding-left:30px!important;}
[data-slot='aui_edit-composer-root'] button[aria-label='Send']{right:auto!important;left:8px!important;}}
@media (prefers-reduced-transparency:reduce){${$H}{[data-claude-search-scrim],[data-slot='dialog-overlay']{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;}
&[data-hermes-theme^='claude-chat']{--cs-canvas: var(--theme-background-seed);--ui-chat-surface-background: var(--cs-canvas);--cs-rail: var(--theme-sidebar-seed);--ui-sidebar-surface-background: var(--theme-sidebar-seed);--cs-bubble: var(--cs-bubble-solid);}}}
@media (prefers-contrast:more){${$H}{--cs-edge: color-mix(in srgb, var(--cs-ink) 38%, transparent);--cs-edge-soft: color-mix(in srgb, var(--cs-ink) 28%, transparent);--cs-edge-strong: color-mix(in srgb, var(--cs-ink) 55%, transparent);--cs-composer-edge: color-mix(in srgb, var(--cs-ink) 48%, transparent);--cs-menu-edge: color-mix(in srgb, var(--cs-ink) 48%, transparent);button:focus-visible,[role='button']:focus-visible,[role='menuitem']:focus-visible,[role='tab']:focus-visible{outline:2px solid var(--cs-accent)!important;outline-offset:2px!important;}}}
@media (prefers-reduced-motion:reduce){${$H}{[data-slot='composer-surface']{[data-claude-playback-enter='true']{animation:none!important;}
[data-claude-playback-exit='true']{display:none!important;}}}}
${$H}{:is([data-claude-context-menu='true'],[data-slot='composer-completion-drawer']){max-height:min(40vh,360px)!important;padding:var(--cs-menu-padding)!important;border:1px solid color-mix(in srgb,var(--cs-ink) 10%,transparent)!important;border-radius:var(--cs-menu-radius)!important;background:var(--cs-card)!important;box-shadow:var(--cs-pop-shadow)!important;backdrop-filter:none!important;overflow-x:hidden!important;overflow-y:auto!important;}
[data-claude-context-menu='true']{width:240px!important;max-width:calc(100vw - 24px)!important;}
[data-claude-context-menu='true']{[data-slot='dropdown-menu-label']{padding:var(--cs-menu-label-padding)!important;color:var(--cs-ink-3,var(--ui-text-tertiary))!important;font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:12px!important;line-height:15px!important;font-weight:500!important;letter-spacing:normal!important;text-transform:none!important;}
[data-slot='dropdown-menu-item']{height:var(--cs-menu-item-height)!important;min-height:var(--cs-menu-item-height)!important;gap:8px!important;padding:var(--cs-menu-item-padding)!important;border-radius:var(--cs-menu-item-radius)!important;color:var(--cs-ink)!important;font-family:var(--font-sans,${SYSTEM_FONT})!important;font-size:14px!important;line-height:20px!important;}
[data-slot='dropdown-menu-item']:is(:hover,:focus,[data-highlighted]){background:var(--cs-menu-highlight,var(--cs-quiet-hover))!important;color:var(--cs-ink)!important;}
[data-slot='dropdown-menu-item'] svg{width:14px!important;height:14px!important;color:color-mix(in srgb,var(--cs-ink) 68%,transparent)!important;}
[data-slot='dropdown-menu-separator']{margin:var(--cs-menu-separator-margin)!important;background:var(--cs-menu-separator,color-mix(in srgb,var(--cs-ink) 10%,transparent))!important;}}
[data-slot='composer-completion-drawer']{right:5px!important;left:5px!important;width:auto!important;max-width:none!important;}
[data-slot='composer-completion-drawer']{> button{min-height:var(--cs-menu-item-height)!important;padding:var(--cs-menu-item-padding)!important;border-radius:var(--cs-menu-item-radius)!important;font-size:13px!important;line-height:19px!important;}
> button > span{line-height:19px!important;}
> div:not(:has(button)){padding:6px 10px 2px!important;font-size:12px!important;font-weight:400!important;line-height:17px!important;letter-spacing:normal!important;text-transform:none!important;color:var(--cs-ink-3)!important;}
> div:not(:has(button))::first-letter{text-transform:uppercase;}}
:is([data-slot='composer-root'],[data-slot='composer-dock']) div.absolute.inset-x-0.bottom-full{right:26px!important;bottom:100%!important;left:26px!important;z-index:3!important;width:auto!important;padding:0!important;border:0!important;background:transparent!important;background-image:none!important;box-shadow:none!important;filter:none!important;transform:none!important;backdrop-filter:none!important;overflow:visible auto!important;}
[data-slot='composer-dock'] > div[class~='overflow-y-auto'][class*='max-h-']{position:relative!important;right:auto!important;bottom:auto!important;left:auto!important;z-index:3!important;width:auto!important;margin-right:26px!important;margin-bottom:0!important;margin-left:26px!important;border:0!important;background:transparent!important;background-image:none!important;box-shadow:none!important;filter:none!important;transform:none!important;translate:none!important;backdrop-filter:none!important;}
[data-slot='composer-status-stack']{[data-slot='status-stack-section'] > [role='alert']:has(> div > .codicon-error){min-width:0!important;margin:8px!important;padding:8px 10px!important;gap:10px!important;align-items:flex-start!important;border:1px solid color-mix(in srgb,var(--cs-danger) 18%,var(--cs-edge-soft))!important;border-radius:12px!important;background:var(--cs-card)!important;color:var(--cs-ink)!important;font-size:12px!important;line-height:20px!important;}
[data-slot='status-stack-section'] > [role='alert'][data-claude-has~="child-div-codicon-error"] > div{flex:1!important;min-width:0!important;align-items:flex-start!important;gap:8px!important;white-space:normal!important;overflow:visible!important;}
[data-slot='status-stack-section'] > [role='alert'][data-claude-has~="child-div-codicon-error"] > div > span{min-width:0!important;white-space:normal!important;overflow-wrap:anywhere!important;overflow:visible!important;text-overflow:clip!important;}
[data-slot='status-stack-section'] > [role='alert'] > div > .codicon-error{color:var(--cs-danger)!important;}
[data-slot='status-stack-section'] > [role='alert'][data-claude-has~="child-div-codicon-error"] > button{border-radius:999px!important;color:var(--cs-ink-2)!important;}
[data-slot='status-stack-section'] > [role='alert'][data-claude-has~="child-div-codicon-error"] > button:hover{background:var(--cs-hover)!important;}
> div:has(> [data-slot='status-stack-scroll']){margin:0 26px!important;padding:0!important;border:0!important;border-radius:20px 20px 0 0!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;}}
[data-slot='composer-status-stack'][data-claude-has-task-section='true'] [data-slot='status-stack-scroll']{display:flex!important;min-height:0!important;flex-direction:column!important;overflow:hidden!important;}
[data-slot='composer-status-stack'][data-claude-has-task-section='true']{overflow:hidden!important;}
[data-claude-status-card='true']:has([data-claude-task-section='true']){display:flex!important;min-height:0!important;max-height:40vh!important;flex-direction:column!important;}
[data-claude-status-card='true'][data-claude-has~="claude-task-section-true"] > div:not([data-claude-task-section='true']){flex:0 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain;}
[data-claude-task-section='true']{display:flex!important;min-height:0!important;flex:0 100000 auto!important;overflow:hidden!important;> div{display:flex!important;width:100%!important;min-height:0!important;flex-direction:column!important;}
> div > div:first-child{flex:0 0 auto!important;}
> div > div:nth-child(2){min-height:0!important;flex:1 1 auto!important;overflow-y:auto!important;overscroll-behavior:contain;}}
[data-claude-status-card='true'],:is([data-slot='composer-root'],[data-slot='composer-dock']) div.absolute.inset-x-0.bottom-full > div:first-child,[data-slot='composer-dock'] > div[class~='overflow-y-auto'][class*='max-h-'] > div:first-child{margin:0!important;padding:4px 8px 2px!important;border:0 none transparent!important;border-radius:20px 20px 0 0!important;background:var(--cs-status-panel)!important;box-shadow:none!important;backdrop-filter:none!important;overflow:hidden!important;}
[data-claude-status-card='true'] > div + div,:is([data-slot='composer-root'],[data-slot='composer-dock']) div.absolute.inset-x-0.bottom-full > div:first-child > div + div,[data-slot='composer-dock'] > div[class~='overflow-y-auto'][class*='max-h-'] > div:first-child > div + div{border-top:0!important;}
[data-claude-status-card='true'] button,:is([data-slot='composer-root'],[data-slot='composer-dock']) div.absolute.inset-x-0.bottom-full > div:first-child button,[data-slot='composer-dock'] > div[class~='overflow-y-auto'][class*='max-h-'] > div:first-child button{border-radius:12px!important;color:color-mix(in srgb,var(--cs-ink) 68%,transparent)!important;}
[data-claude-status-card='true'] button:hover,:is([data-slot='composer-root'],[data-slot='composer-dock']) div.absolute.inset-x-0.bottom-full > div:first-child button:hover,[data-slot='composer-dock'] > div[class~='overflow-y-auto'][class*='max-h-'] > div:first-child button:hover{color:var(--cs-ink)!important;}
[data-claude-status-card='true'] [class~='group/status-row'],:is([data-slot='composer-root'],[data-slot='composer-dock']) div.absolute.inset-x-0.bottom-full > div:first-child [class~='group/status-row'],[data-slot='composer-dock'] > div[class~='overflow-y-auto'][class*='max-h-'] > div:first-child [class~='group/status-row']{min-height:24px!important;gap:6px!important;padding:1px 8px!important;border-radius:8px!important;}
[data-claude-status-card='true'] .status-artifacts > [data-slot='status-row']{align-items:center!important;}
[data-slot='composer-status-stack']{[data-slot='status-row'][data-claude-has~="child-status-row-icon-codicon-comment"] > .status-row-actions{align-self:center!important;}
[data-slot='status-row'][data-claude-has~="child-status-row-icon-codicon-comment"] > .status-row-actions > button{margin-top:0!important;}}
[data-slot='aui_intro'] [aria-label='HERMES AGENT']{color:var(--cs-ink)!important;mix-blend-mode:normal!important;}
&{--cs-browser-tab: var(--ui-row-active-background);--cs-browser-divider: var(--ui-stroke-tertiary);}
[data-titlebar-cluster][data-claude-titlebar-aligned]{top:calc(var(--cs-bar-controls-top) + var(--cs-titlebar-offset,0px))!important;}
[data-claude-titlebar-tools]{right:calc(100vw - var(--cs-right-controls-start,100vw) + 4px)!important;top:var(--cs-titlebar-tools-top,var(--cs-bar-controls-top))!important;}
[data-window-top] > [data-panel-header],[data-tree-group] > [data-panel-header]:has([data-zone-tabstrip]){height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;}
[data-window-top]{> [data-panel-header] [data-zone-tabstrip][class~='absolute']{top:0!important;bottom:auto!important;left:var(--panel-titlebar-left,0px)!important;right:var(--panel-titlebar-right,0px)!important;-webkit-app-region:drag!important;}
> [data-panel-header] > [data-window-drag-handle]{height:var(--cs-bar-height)!important;}
> [data-panel-header][data-claude-has~="zone-tabstrip"] > [data-window-drag-handle]{position:absolute!important;inset:0 0 auto!important;height:4px!important;pointer-events:none;}}
[data-tree-group='grp-main']{--cs-strip-bg: var(--cs-canvas);}
[data-tree-group]:not([data-tree-group='grp-sessions']){> [data-panel-header]:has([data-zone-tabstrip]){background:var(--cs-strip-bg,var(--cs-card-bg))!important;}
[data-zone-tabstrip]{--pane-tab-active-accent: transparent;--pane-tab-active-bg: var(--cs-browser-tab);height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;box-sizing:border-box!important;padding:var(--cs-bar-padding-top) 8px var(--cs-bar-padding-bottom)!important;gap:var(--cs-bar-gap)!important;border:0!important;background:var(--cs-strip-bg,var(--cs-card-bg))!important;box-shadow:none!important;}
[data-zone-tabstrip] > [role='tablist']{align-items:center!important;gap:var(--cs-bar-gap)!important;}
[data-zone-tabstrip] > button{flex:none!important;width:var(--cs-bar-button-size)!important;height:var(--cs-bar-button-size)!important;padding:0!important;border-radius:var(--cs-bar-button-radius)!important;}
[data-zone-tabstrip] [role='tab']:not([data-claude-terminal-tab]){--tab-bg: var(--cs-strip-bg, var(--cs-card-bg));--tab-face: var(--cs-strip-bg, var(--cs-card-bg));height:28px!important;min-height:28px!important;border-radius:10px!important;border:0!important;box-shadow:none!important;overflow:hidden!important;}
[data-zone-tabstrip] [role='tab']:not([data-claude-terminal-tab]):is([aria-selected='true'],[data-active='true']){--tab-bg: var(--cs-browser-tab);--tab-face: var(--cs-browser-tab);background:var(--cs-browser-tab)!important;color:var(--ui-text-primary)!important;}}
[data-tree-group] [data-zone-tabstrip] [role='tab'] > :is(span,button) > span.truncate,[data-tree-group] [data-zone-tabstrip] [role='tab'] > .pane-tab-content > :is(span,button) > span.truncate{font-size:12px!important;font-weight:400!important;text-transform:none!important;letter-spacing:normal!important;}
[data-tree-group]:not([data-tree-group='grp-sessions']){[data-zone-tabstrip] [role='tab'] > span:last-child[data-claude-has~="child-button-label"] > [aria-hidden],[data-zone-tabstrip] [role='tab'] > span:last-child[data-claude-has~="child-button-label"] > button[aria-label]{background:transparent!important;background-image:none!important;box-shadow:none!important;}
[data-zone-tabstrip] [data-slot='pane-tab'][data-closeable]:not([data-vertical='true']) > .pane-tab-content{padding-inline-end:28px!important;-webkit-mask-image:none!important;mask-image:none!important;}
[data-zone-tabstrip] [data-slot='pane-tab'][data-closeable]:not([data-vertical='true']) > span:last-child[data-claude-has~="tab-labelled-button"]{inset:4px 4px 4px auto!important;align-items:center!important;}
[data-zone-tabstrip] [data-slot='pane-tab'][data-closeable]:not([data-vertical='true']) > span:last-child[data-claude-has~="child-button-label"] > button[aria-label]{width:20px!important;height:20px!important;padding:0!important;border-radius:50%!important;background:color-mix(in srgb,var(--cs-ink,var(--ui-text-primary)) 10%,transparent)!important;}}
aside[data-preview-browser]{background:var(--cs-card-bg)!important;.bg-background{background:var(--cs-card-bg)!important;}}}
${$H}{aside[data-preview-browser]:not(#claude-browser) > div:first-child > div[data-claude-has~="child-div-input-slot-input"]{position:relative!important;height:36px!important;min-height:36px!important;flex:0 0 auto!important;display:flex!important;flex-wrap:nowrap!important;align-items:center!important;box-sizing:border-box!important;padding:0 4px!important;gap:8px!important;border:0!important;border-bottom:1px solid var(--cs-browser-divider)!important;border-radius:0!important;background:var(--cs-card-bg)!important;box-shadow:none!important;}
[data-tree-group] aside[data-preview-browser]:not(#claude-browser) > div:first-child > div[data-claude-has~="child-div-input-slot-input"] button:is([aria-label='Copy URL'],[aria-label='Pop out'],[aria-label='Pop in'],[aria-label='Open in browser'],[aria-label='Show preview console'],[aria-label='Hide preview console'],[aria-label='Open preview DevTools'],[aria-label='Hide preview DevTools'],[aria-label='Close']){display:none!important;}
aside[data-preview-browser]:not(#claude-browser){> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button{width:24px!important;min-width:24px!important;height:24px!important;min-height:24px!important;flex-shrink:0!important;padding:0!important;border:0!important;border-radius:6px!important;background:transparent!important;box-shadow:none!important;color:var(--cs-ink-2,var(--ui-text-secondary))!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button:disabled{opacity:.45!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button:is(:hover,:focus-visible):not(:disabled),> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button[aria-pressed='true']{background:var(--cs-quiet-fill-hover)!important;color:var(--ui-text-primary)!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button > svg{width:16px!important;height:16px!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > div:has(> input[data-slot='input']){min-width:60px!important;flex:1 1 auto!important;margin:0!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input']{width:100%!important;height:24px!important;min-height:24px!important;box-sizing:border-box!important;margin:0!important;padding:0 8px!important;border-width:1px!important;border-style:solid!important;border-radius:6px!important;background:var(--cs-fill-field)!important;box-shadow:none!important;color:var(--ui-text-primary)!important;caret-color:var(--cs-accent,var(--theme-primary,currentColor));font-size:14px!important;line-height:22px!important;transition:border-color 150ms ease-out,box-shadow 150ms ease-out;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input']:not([aria-invalid='true']){border-color:var(--cs-hairline)!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input']:not([aria-invalid='true']):hover{border-color:var(--cs-hairline-strong)!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input'].pl-6{padding-left:24px!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input']::placeholder{color:var(--cs-ink-3,var(--ui-text-tertiary))!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input']:not([aria-invalid='true']):focus-visible{border-color:var(--cs-accent,var(--theme-primary,currentColor))!important;box-shadow:0 0 6px 1px color-mix(in srgb,var(--cs-accent,var(--theme-primary,currentColor)) 30%,transparent)!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input']:focus-visible{outline:0!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] input[data-slot='input'][value='about:blank']:not(:focus){color:transparent!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > div:has(> input[data-slot='input'][value='about:blank']:not(:focus))::before{content:var(--cs-text-browser-type-url,'Type a URL');position:absolute;left:9px;top:50%;transform:translateY(-50%);color:var(--cs-ink-3,var(--ui-text-tertiary));font-size:14px;pointer-events:none;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button[aria-label='Annotate'] > :is(svg,i){display:none!important;}
> div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button[aria-label='Annotate']::before{content:'';display:block;flex:0 0 16px;width:16px;height:16px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.25' stroke-linejoin='round'%3E%3Cpath d='M3.75 2.75 12.5 6.6 8.9 7.8l3.35 3.35-1.35 1.35L7.55 9.15l-1.2 3.6z'/%3E%3C/svg%3E") center / 16px 16px no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='1.25' stroke-linejoin='round'%3E%3Cpath d='M3.75 2.75 12.5 6.6 8.9 7.8l3.35 3.35-1.35 1.35L7.55 9.15l-1.2 3.6z'/%3E%3C/svg%3E") center / 16px 16px no-repeat;}}
aside[data-preview-browser][data-claude-annotating]:not(#claude-browser) > div:first-child > div[data-claude-has~="child-div-input-slot-input"] > button[aria-label='Annotate']{background:var(--cs-pane-active)!important;color:var(--cs-pane-active-glyph)!important;}
aside[data-preview-browser][data-claude-annotating]{position:relative;}
[data-claude-annotate-bar]{position:absolute;left:50%;bottom:14px;z-index:30;transform:translateX(-50%);display:flex;align-items:center;gap:2px;padding:4px;border:1px solid var(--cs-edge,var(--ui-stroke-tertiary));border-radius:10px;background:var(--cs-raised,var(--ui-editor-surface-background));box-shadow:0 6px 20px color-mix(in srgb,black 30%,transparent);-webkit-app-region:no-drag;white-space:nowrap;> button{display:inline-flex;align-items:center;justify-content:center;gap:2px;height:28px;min-width:28px;padding:0 6px;border:0;border-radius:7px;background:transparent;color:var(--cs-ink-2,var(--ui-text-secondary));cursor:pointer;}
[hidden]{display:none!important;}
> button:is(:hover,[aria-expanded='true']):not(:disabled){background:var(--ui-row-hover-background);color:var(--ui-text-primary);}
> button[aria-pressed='true']{background:var(--cs-pane-active);color:var(--cs-pane-active-glyph);}
svg{width:16px;height:16px;flex:0 0 16px;}}
[data-claude-annotate-split]{display:inline-flex;align-items:center;gap:2px;> span{display:inline-flex;}
> svg:last-child{width:12px;height:12px;flex-basis:12px;}}
[data-claude-annotate-sep]{width:1px;height:18px;margin:0 4px;background:var(--cs-edge-soft,var(--ui-stroke-quaternary));}
[data-claude-annotate-dot]{display:inline-block;width:14px;height:14px;box-sizing:border-box;border:1px solid color-mix(in srgb,var(--ui-text-primary) 30%,transparent);border-radius:50%;}
[data-claude-annotate-stroke]{display:inline-block;width:20px;min-height:1px;border-radius:4px;background:var(--ui-text-primary);}
[data-claude-annotate-add]{height:26px;margin-left:4px;padding:0 10px;border:0;border-radius:7px;background:color-mix(in srgb,var(--ui-text-primary) 16%,transparent);color:var(--ui-text-primary);font-size:13px;font-weight:500;cursor:pointer;}
[data-claude-annotate-add]:disabled{opacity:.5;cursor:default;}
[data-claude-annotate-menu]{position:absolute;bottom:calc(100% + 6px);display:flex;flex-direction:column;min-width:150px;padding:4px;border:1px solid var(--cs-edge,var(--ui-stroke-tertiary));border-radius:10px;background:var(--cs-raised,var(--ui-editor-surface-background));box-shadow:0 6px 20px color-mix(in srgb,black 30%,transparent);> button{display:flex;align-items:center;gap:10px;height:30px;padding:0 10px;border:0;border-radius:6px;background:transparent;color:var(--ui-text-primary);font-size:13px;text-align:left;cursor:pointer;}
> button:hover{background:var(--ui-row-hover-background);}
> button > svg{width:16px;height:16px;flex:0 0 16px;}
[data-claude-annotate-dot]{width:18px;height:18px;}
[data-claude-annotate-stroke]{width:26px;}
[data-claude-annotate-check]{width:14px;height:14px;flex-basis:14px;margin-left:auto;color:var(--cs-pane-active-glyph);visibility:hidden;}
> button[aria-checked='true'] [data-claude-annotate-check]{visibility:visible;}}
aside[data-preview-browser]:not(#claude-browser){[data-claude-browser-empty]{gap:0!important;}
[data-claude-browser-empty] > i.codicon-globe{font-size:22px!important;width:22px!important;height:22px!important;margin-bottom:14px;color:var(--cs-ink-3,var(--ui-text-tertiary))!important;opacity:1!important;}
[data-claude-browser-empty] > p{max-width:320px!important;font-size:0!important;line-height:0!important;text-align:center!important;}
[data-claude-browser-empty] > p::before{content:var(--cs-text-browser-title,'Browse with Hermes');display:block;margin-bottom:6px;color:var(--ui-text-primary);font-size:14px;font-weight:600;line-height:20px;}
[data-claude-browser-empty] > p::after{content:var(--cs-text-browser-hint,'Type a URL or ask Hermes to open a site. Hermes can read, click, and type.');display:block;color:var(--cs-ink-2,var(--ui-text-secondary));font-size:13px;line-height:19px;}}
aside[data-preview-browser]:not(#claude-browser)[data-claude-viewport]{div:has(> webview){justify-content:center!important;align-items:flex-start!important;overflow:auto!important;background:var(--cs-card-bg)!important;}
webview{flex:0 0 var(--cs-viewport-width)!important;width:var(--cs-viewport-width)!important;min-width:var(--cs-viewport-width)!important;height:var(--cs-viewport-height)!important;min-height:var(--cs-viewport-height)!important;}}}
${$T}{[data-tree-group]{> [data-panel-header]:has(> [data-claude-browser-strip]:not(#claude-browser)){height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;}
[data-zone-tabstrip][data-claude-browser-strip]:not(#claude-browser){height:var(--cs-bar-height)!important;min-height:var(--cs-bar-height)!important;align-items:center!important;box-sizing:border-box!important;padding:var(--cs-bar-padding-top) 8px var(--cs-bar-padding-bottom) 4px!important;}}
[data-claude-browser-strip]:not(#claude-browser){> button[aria-label='Hide']{display:none!important;}
[role='tab'][data-tree-tab^='preview-tile:url:']{height:24px!important;min-height:24px!important;background:transparent!important;box-shadow:none!important;border:0!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] .pane-tab-content > span:first-child{display:none!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] span.truncate{color:var(--cs-ink-2,var(--ui-text-secondary))!important;font-size:13px!important;font-weight:400!important;letter-spacing:0!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'],[role='tab'][data-tree-tab^='preview-tile:url:'] .pane-tab-content,[role='tab'][data-tree-tab^='preview-tile:url:'] .pane-tab-content > span{width:auto!important;min-width:0!important;padding:0!important;margin:0!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] .pane-tab-content{padding:0 6px 0 8px!important;}
button[aria-label='New tab'],button[aria-label='New tab'] > i{color:var(--ui-text-primary)!important;opacity:1!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'][aria-selected='true'] span.truncate{color:var(--ui-text-primary)!important;}
[role='tab'][data-claude-blank] span.truncate{font-size:0!important;}
[role='tab'][data-claude-blank] span.truncate::after{content:var(--cs-text-new-tab,'New tab');font-size:13px;}
> [role='tablist']{align-items:center!important;gap:var(--cs-bar-gap)!important;overflow:hidden!important;}
[role='tab'][data-tree-tab^='preview-tile:url:']{position:relative!important;flex:0 1 auto!important;min-width:26px!important;max-width:180px!important;border-radius:6px!important;overflow:hidden!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] span.truncate{text-overflow:clip!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'][aria-selected='true']{background:var(--cs-pressed,var(--ui-row-active-background))!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'][aria-selected='true'] .pane-tab-content{padding-right:28px!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] > span[data-claude-has~="tab-close"]{right:3px!important;width:22px!important;justify-content:center!important;opacity:0!important;pointer-events:none!important;}
[role='tab'][data-tree-tab^='preview-tile:url:']:is([aria-selected='true'],:hover,:focus-within) > span[data-claude-has~="tab-close"]{opacity:1!important;pointer-events:auto!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] button[aria-label='Close']{width:22px!important;background:transparent!important;border-radius:0!important;color:var(--cs-ink-2,var(--ui-text-secondary))!important;}
[role='tab'][data-tree-tab^='preview-tile:url:'] button[aria-label='Close']:hover{color:var(--ui-text-primary)!important;}
button[aria-label='New tab'][data-claude-tab-limit],button[aria-label='New tab'][data-claude-tab-limit] > i{color:var(--cs-ink-3,var(--ui-text-tertiary))!important;background:transparent!important;cursor:default!important;}}
[data-claude-tab-limit-tip]{position:fixed;z-index:2147483000;max-width:220px;padding:6px 9px;border-radius:8px;border:1px solid var(--cs-edge,var(--ui-stroke-tertiary));background:var(--cs-raised,var(--ui-editor-surface-background));color:var(--ui-text-primary);font-size:13px;line-height:1.35;pointer-events:none;box-shadow:0 4px 14px color-mix(in srgb,black 25%,transparent);}
[data-claude-tab-limit-tip][hidden]{display:none;}
[data-claude-browser-strip]:not(#claude-browser){[role='tab'][data-tree-tab^='preview-tile:url:'] button[aria-label='Close'] > i{font-size:14px!important;}
[role='tab'][data-tree-tab^='preview-tile:url:']:not([aria-selected='true']):is(:hover,:focus-within) .pane-tab-content{-webkit-mask-image:linear-gradient(to left,transparent 25px,black 36px)!important;mask-image:linear-gradient(to left,transparent 25px,black 36px)!important;}}
[data-claude-terminal-header='browser-actions']{-webkit-app-region:no-drag;display:flex;align-items:center;gap:4px;margin-left:auto;flex-shrink:0;}}
${$T}[data-claude-expanded='browser'] [data-tree-split]:not([data-claude-preview-column] [data-tree-split]) > div:not([data-claude-preview-column]):not(:has([data-claude-preview-column])):not(:has([data-tree-group='grp-sessions'])){display:none!important;}
${$T}[data-claude-expanded='browser'] [data-tree-split] > [data-claude-preview-column]{flex:1 1 0%!important;max-width:none!important;}
${$H}{[data-tree-split]{> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0']{--cs-split-scale: .25;--cs-split-color: var(--cs-rail-divider, var(--ui-stroke-secondary));}
> div[data-claude-has~="child-tree-group-aside-preview-browser"] > [role='separator'][class~='inset-y-0']{--cs-split-scale: .5;--cs-split-color: var(--cs-browser-divider);}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0'] > span:first-child,> div[data-claude-has~="child-tree-group-aside-preview-browser"] > [role='separator'][class~='inset-y-0'] > span:first-child{width:1px!important;left:1px!important;transform:scaleX(var(--cs-split-scale))!important;transform-origin:left center!important;opacity:1!important;background:var(--cs-split-color)!important;}
> div[data-claude-has~="child-tree-group-grp-sessions"]:not([style*='display: none']) + div > [role='separator'][class~='inset-y-0'] > span:nth-child(2),> div[data-claude-has~="child-tree-group-aside-preview-browser"] > [role='separator'][class~='inset-y-0'] > span:nth-child(2){opacity:0!important;}}}
`
const localStore={
get(key){try{return window.localStorage.getItem(key)}catch{return null}},
set(key,value){try{window.localStorage.setItem(key,value)}catch{ /* not kept */}},
remove(key){try{window.localStorage.removeItem(key)}catch{ /* nothing to remove */}},
keys(){try{return Object.keys(window.localStorage)}catch{return[]}}
}
const SKIN_LEGACY_STORAGE_KEYS=[
'claude-skin:browser-kept-closed',
'claude-skin:files-ignored-on',
'claude-chat-look.files-settings',
'claude-chat-look.terminal-settings',
'claude-chat-look.changes-settings',
'claude-chat-look.files.hidden',
'claude-chat-look.plugin-panes.off',
'claude-chat-look.plugin-pane-icons',
'claude-chat-look.pane-sizes',
'claude-chat-look.side-width',
'claude-chat-look.sidebar.visible',
'claude-chat-look.openToolStacks',
'claude-chat-look.foldedFileEdits'
]
const SKIN_STORAGE_MIGRATION_KEY='migrated-local-keys'
function skinStorageName(legacyKey){
for(const prefix of['claude-chat-look.','claude-skin:']){
if(legacyKey.startsWith(prefix))return legacyKey.slice(prefix.length)
}
return legacyKey
}
function skinKeyValueStore(){
if(typeof skinStorageReady==='undefined'||!skinStorageReady)return null
if(typeof pluginStorage==='undefined'||!pluginStorage)return null
return pluginStorage
}
function readSkinStoredText(win,legacyKey){
const store=skinKeyValueStore()
if(store){
try{
const value=store.get(skinStorageName(legacyKey),null)
return typeof value==='string'?value:null
}catch{
return null
}
}
try{
return win.localStorage.getItem(legacyKey)
}catch{
return null
}
}
function writeSkinStoredText(win,legacyKey,text){
const store=skinKeyValueStore()
if(store){
try{
if(text===null)store.remove(skinStorageName(legacyKey))
else store.set(skinStorageName(legacyKey),String(text))
}catch{}
return
}
try{
if(text===null)win.localStorage.removeItem(legacyKey)
else win.localStorage.setItem(legacyKey,String(text))
}catch{}
}
function migrateLegacySkinStorage(storage,legacyStorage){
const usable=storage&&typeof storage.get==='function'&&typeof storage.set==='function'&&typeof storage.remove==='function'
if(!usable)return false
if(!legacyStorage||typeof legacyStorage.getItem!=='function')return false
let migrated
try{
migrated=storage.get(SKIN_STORAGE_MIGRATION_KEY,[])
}catch{
return false
}
const copiedKeys=new Set(Array.isArray(migrated)?migrated:[])
let copiedNow=false
for(const legacyKey of SKIN_LEGACY_STORAGE_KEYS){
if(copiedKeys.has(legacyKey))continue
let legacyValue
try{
legacyValue=legacyStorage?legacyStorage.getItem(legacyKey):null
}catch{
return false
}
const name=skinStorageName(legacyKey)
try{
if(legacyValue!==null&&storage.get(name,null)===null)storage.set(name,legacyValue)
if(legacyValue!==null&&storage.get(name,null)===null)return false
}catch{
return false
}
copiedKeys.add(legacyKey)
copiedNow=true
}
if(!copiedNow)return true
try{
storage.set(SKIN_STORAGE_MIGRATION_KEY,[...copiedKeys])
}catch{
return false
}
return true
}
function skinSettingsChangedEvent(){
return 'claude-chat-look:settings-changed'
}
function announceSkinSettingsChange(key){
const target=globalThis.window
if(!target||typeof target.dispatchEvent!=='function'||typeof target.CustomEvent!=='function')return
target.dispatchEvent(new target.CustomEvent(skinSettingsChangedEvent(),{detail:{key}}))
}
function hermesLabelTable(){
return[
{english:'Close',keys:['common.close']},
{english:'Minimize',keys:['zones.minimize']},
{english:'Hide',keys:['preview.hide']},
{english:'New tab',keys:['zones.newTab']},
{english:'New session tab',keys:['zones.newSessionTab']},
{english:'New terminal',keys:['rightSidebar.terminalNew']},
{english:'Terminals',keys:['rightSidebar.terminalsAria']},
{english:'Refresh tree',keys:['rightSidebar.refreshTree']},
{english:'Pop in',keys:['preview.popIn']},
{english:'Pop out',keys:['preview.popOut']},
{english:'Open in browser',keys:['preview.openInBrowser']},
{english:'Address',keys:['preview.web.address']},
{english:'Copy URL',keys:['contextMenu.link.copyUrl']},
{english:'Send',keys:['composer.send'],withoutTranslator:['Envoyer']},
{english:'Stop',keys:['assistant.thread.stop']},
{english:'Start voice conversation',keys:['composer.startVoice']},
{english:'Voice dictation',keys:['composer.voiceDictation'],withoutTranslator:['Dictée vocale']},
{english:'Stop dictation',keys:['composer.stopDictation']},
{english:'Transcribing dictation',keys:['composer.transcribingDictation']},
{english:'Voice chat engine',keys:['composer.voiceEngine']},
{english:'Search sessions',keys:['sidebar.searchAria']},
{english:'Open settings',keys:['titlebar.openSettings']},
{english:'Filters',keys:['sidebar.filter.filters']},
{english:'Annotate',keys:['preview.web.annotate']},
{english:'Show preview console',keys:['preview.web.showConsole']},
{english:'Hide preview console',keys:['preview.web.hideConsole']},
{english:'Open preview DevTools',keys:['preview.web.openDevTools']},
{english:'Hide preview DevTools',keys:['preview.web.hideDevTools']},
{english:'Running',keys:['assistant.tool.statusRunning','statusStack.running']},
{english:'Dismiss',keys:['statusStack.dismiss']},
{english:'Show Earlier today sessions',translated:translate=>translate('sidebar.projects.toggle',translate('sidebar.dateDivider.today'),true)},
{english:'Hide Earlier today sessions',translated:translate=>translate('sidebar.projects.toggle',translate('sidebar.dateDivider.today'),false)}
]
}
function hermesTranslator(){
if(typeof hermesSdk==='undefined'||!hermesSdk)return null
const translate=hermesSdk.translateNow
return typeof translate==='function'?translate:null
}
function translatedHermesLabel(translate,key,...args){
try{
const label=translate(key,...args)
return typeof label==='string'&&label&&label!==key?label:null
}catch{
return null
}
}
function skinLocale(){
const lang=String(globalThis.document?.documentElement?.lang||'').toLowerCase()
if(/^zh-(hant|tw|hk|mo)/.test(lang))return 'zh-hant'
const base=lang.split('-')[0]
return['zh','ja','ar','ru','fr','de','es'].includes(base)?base:'en'
}
function skinIntlLocale(){
const locale=skinLocale()
if(locale!=='en')return locale==='zh-hant'?'zh-Hant':locale
const raw=(globalThis.document?.documentElement?.lang||'').trim().replace(/_/g,'-')
if(raw&&!/^en(?:$|-)/i.test(raw)){
try{
const matched=Intl.DateTimeFormat.supportedLocalesOf([raw])[0]
if(matched)return matched
}catch{}
}
return 'en-US'
}
function skinTextTable(){
return skinTextTable.cache??={
'nav-new':'New|新建|新增|新規|جديد|Новый|Nouveau|Neu|Nuevo',
'nav-scheduled':'Scheduled|定时任务|排程|スケジュール|المجدولة|Запланированные|Planifiées|Geplant|Programadas',
'today':'@modelPicker.today|Today|今天|今天|今日|اليوم|Сегодня|Aujourd’hui|Heute|Hoy',
'files':'@sidebar.files|Files|文件|檔案|ファイル|الملفات|Файлы|Fichiers|Dateien|Archivos',
'not-applied':'Not applied|未应用|未套用|未適用|لم يُطبَّق|Не применено|Non appliqué|Nicht angewendet|No aplicado',
'approval-question':'Allow Hermes to run this command?|允许 Hermes 运行此命令？|允許 Hermes 執行此命令？|Hermes にこのコマンドの実行を許可しますか？|هل تسمح لـ Hermes بتشغيل هذا الأمر؟|Разрешить Hermes выполнить эту команду?|Autoriser Hermes à exécuter cette commande ?|Hermes erlauben, diesen Befehl auszuführen?|¿Permitir que Hermes ejecute este comando?',
'approval-deny':'@assistant.approval.deny|Deny|拒绝|拒絕|拒否|رفض|Отклонить|Refuser|Ablehnen|Denegar',
'approval-allow-once':'Allow once|允许一次|允許一次|今回のみ許可|السماح مرة واحدة|Разрешить один раз|Autoriser une fois|Einmal erlauben|Permitir una vez',
'browser-type-url':'Type a URL|输入网址|輸入網址|URL を入力|اكتب عنوان URL|Введите URL|Saisissez une URL|URL eingeben|Escribe una URL',
'browser-title':'Browse with Hermes|使用 Hermes 浏览|使用 Hermes 瀏覽|Hermes でブラウズ|تصفّح مع Hermes|Просмотр с Hermes|Naviguer avec Hermes|Mit Hermes surfen|Navega con Hermes',
'browser-hint':'Type a URL or ask Hermes to open a site. Hermes can read, click, and type.|输入网址，或让 Hermes 打开一个网站。Hermes 可以阅读、点击和输入。|輸入網址，或請 Hermes 開啟網站。Hermes 可以閱讀、點擊和輸入。|URL を入力するか、Hermes にサイトを開くよう頼んでください。Hermes は読み取り、クリック、入力ができます。|اكتب عنوان URL أو اطلب من Hermes فتح موقع. يمكن لـ Hermes القراءة والنقر والكتابة.|Введите URL или попросите Hermes открыть сайт. Hermes умеет читать, нажимать и вводить текст.|Saisissez une URL ou demandez à Hermes d’ouvrir un site. Hermes peut lire, cliquer et saisir du texte.|Geben Sie eine URL ein oder bitten Sie Hermes, eine Website zu öffnen. Hermes kann lesen, klicken und tippen.|Escribe una URL o pide a Hermes que abra un sitio. Hermes puede leer, hacer clic y escribir.',
'new-tab':'@zones.newTab|New tab|新标签页|新增分頁|新しいタブ|علامة تبويب جديدة|Новая вкладка|Nouvel onglet|Neuer Tab|Nueva pestaña',
'composer-commands':'Type / for commands|输入 / 使用命令|輸入 / 使用命令|/ でコマンド|اكتب / للأوامر|Введите / для команд|Tapez / pour les commandes|/ für Befehle eingeben|Escribe / para ver comandos',
'composer-task':'Describe a task or ask a question|描述任务或提出问题|描述任務或提出問題|タスクを説明するか、質問してください|صف مهمة أو اطرح سؤالًا|Опишите задачу или задайте вопрос|Décrivez une tâche ou posez une question|Beschreiben Sie eine Aufgabe oder stellen Sie eine Frage|Describe una tarea o haz una pregunta',
'effort-minimal':'@shell.modelOptions.minimal|Minimal|最低|最低|最小|أدنى|Минимальное|Minimal|Minimal|Mínimo',
'effort-medium':'@shell.modelOptions.medium|Medium|中|中|中|متوسط|Среднее|Moyen|Mittel|Medio',
'effort-xhigh':'@shell.modelOptions.xhigh|Extra High|超高|超高|最高|عالٍ جدًا|Очень высокое|Très élevé|Sehr hoch|Muy alto',
'think-0':'Thinking…|思考中…|思考中…|考え中…|يفكر…|Думает…|Réflexion…|Denkt nach…|Pensando…',
'think-15':'Still thinking…|仍在思考…|仍在思考…|まだ考え中…|لا يزال يفكر…|Всё ещё думает…|Réflexion en cours…|Denkt noch nach…|Sigue pensando…',
'think-30':'Thinking more…|继续思考…|繼續思考…|さらに考え中…|يفكر أكثر…|Думает дальше…|Réflexion approfondie…|Denkt weiter nach…|Pensando más…',
'think-45':'Thinking some more…|再想一会儿…|再想一下…|もう少し考え中…|يفكر أكثر قليلًا…|Думает ещё немного…|Encore un peu de réflexion…|Denkt noch etwas nach…|Pensando un poco más…',
'think-60':'Almost done thinking…|快想好了…|快想好了…|もうすぐ考え終わります…|أوشك على الانتهاء من التفكير…|Почти додумал…|Réflexion presque terminée…|Fast fertig mit Nachdenken…|Casi termina de pensar…',
'think-done':'Thought for {0}|已思考 {0}|已思考 {0}|{0} 考えました|فكّر لمدة {0}|Думал {0}|A réfléchi pendant {0}|{0} nachgedacht|Pensó durante {0}',
'voice-dictation':'@composer.voiceDictation|Voice dictation',
'voice-stop-dictation':'@composer.stopDictation|Stop dictation',
'voice-start':'@composer.startVoice|Start voice conversation',
'voice-engine':'@composer.voiceEngine|Voice chat engine',
'voice-dictation-hint':'Click to dictate into your message|点击以语音输入消息|點擊以語音輸入訊息|クリックしてメッセージを音声入力|انقر لإملاء رسالتك|Нажмите, чтобы надиктовать сообщение|Cliquez pour dicter votre message|Klicken, um Ihre Nachricht zu diktieren|Haz clic para dictar tu mensaje',
'voice-stop-hint':'Click to stop and transcribe|点击以停止并转写|點擊以停止並轉錄|クリックして停止し文字起こし|انقر للإيقاف والتفريغ النصي|Нажмите, чтобы остановить и расшифровать|Cliquez pour arrêter et transcrire|Klicken, um zu stoppen und zu transkribieren|Haz clic para detener y transcribir',
'voice-engine-hint':'Choose how voice conversations run|选择语音对话的运行方式|選擇語音對話的執行方式|音声会話の実行方法を選択|اختر طريقة تشغيل المحادثات الصوتية|Выберите, как работают голосовые разговоры|Choisissez le fonctionnement des conversations vocales|Wählen Sie, wie Sprachgespräche laufen|Elige cómo funcionan las conversaciones de voz',
'voice-talk-engine':'Talk with Hermes · {0}|与 Hermes 对话 · {0}|與 Hermes 對話 · {0}|Hermes と話す · {0}|تحدّث مع Hermes · {0}|Говорить с Hermes · {0}|Parler avec Hermes · {0}|Mit Hermes sprechen · {0}|Habla con Hermes · {0}',
'voice-talk':'Talk with Hermes out loud|与 Hermes 语音对话|與 Hermes 語音對話|Hermes と声で話す|تحدّث مع Hermes بصوت عالٍ|Говорить с Hermes вслух|Parler à Hermes à voix haute|Laut mit Hermes sprechen|Habla con Hermes en voz alta',
'context-window':'Context window|上下文窗口|上下文視窗|コンテキストウィンドウ|نافذة السياق|Контекстное окно|Fenêtre de contexte|Kontextfenster|Ventana de contexto',
'context-used':'{0}% used|已使用 {0}%|已使用 {0}%|{0}% 使用済み|تم استخدام {0}%|Использовано {0}%|{0} % utilisé|{0} % belegt|{0} % usado',
'context-none':'No context used yet in this session.|本会话尚未使用上下文。|本工作階段尚未使用上下文。|このセッションではまだコンテキストを使用していません。|لم يُستخدم أي سياق في هذه الجلسة بعد.|В этом сеансе контекст ещё не использовался.|Aucun contexte utilisé dans cette session pour l’instant.|In dieser Session wurde noch kein Kontext verwendet.|Aún no se ha usado contexto en esta sesión.',
'context-label':'Context {0}%|上下文 {0}%|上下文 {0}%|コンテキスト {0}%|السياق {0}%|Контекст {0}%|Contexte {0} %|Kontext {0} %|Contexto {0} %',
'details-this-computer':'This computer|这台电脑|這台電腦|このコンピューター|هذا الكمبيوتر|Этот компьютер|Cet ordinateur|Dieser Computer|Este equipo',
'details-environment':'Environment|环境|環境|環境|البيئة|Окружение|Environnement|Umgebung|Entorno',
'details-context':'Context|上下文|上下文|コンテキスト|السياق|Контекст|Contexte|Kontext|Contexto',
'details-compressions':'Compressions: {0}|压缩次数：{0}|壓縮次數：{0}|圧縮: {0}|مرات الضغط: {0}|Сжатий: {0}|Compressions : {0}|Komprimierungen: {0}|Compresiones: {0}',
'details-sign-in':'Sign in|登录|登入|サインイン|تسجيل الدخول|Войти|Se connecter|Anmelden|Iniciar sesión',
'details-failed':'Failed|失败|失敗|失敗|فشل|Ошибка|Échec|Fehlgeschlagen|Error',
'details-connecting':'Connecting…|正在连接…|正在連線…|接続中…|جارٍ الاتصال…|Подключение…|Connexion…|Verbinden…|Conectando…',
'details-show-more':'Show more|显示更多|顯示更多|さらに表示|عرض المزيد|Показать больше|Afficher plus|Mehr anzeigen|Mostrar más',
'details-show-less':'Show less|收起|收合|表示を減らす|عرض أقل|Показать меньше|Afficher moins|Weniger anzeigen|Mostrar menos',
'details-connectors':'Connectors|连接器|連接器|コネクタ|الموصلات|Коннекторы|Connecteurs|Konnektoren|Conectores',
'details-changes':'Changes|更改|變更|変更|التغييرات|Изменения|Modifications|Änderungen|Cambios',
'details-task':'Background task|后台任务|背景工作|バックグラウンドタスク|مهمة في الخلفية|Фоновая задача|Tâche en arrière-plan|Hintergrundaufgabe|Tarea en segundo plano',
'details-tasks':'Background tasks|后台任务|背景工作|バックグラウンドタスク|مهام في الخلفية|Фоновые задачи|Tâches en arrière-plan|Hintergrundaufgaben|Tareas en segundo plano',
'details-failed-count':'{0} failed|{0} 个失败|{0} 個失敗|{0} 件失敗|فشل {0}|Ошибок: {0}|{0} en échec|{0} fehlgeschlagen|{0} con errores',
'lines':'{0} lines|{0} 行|{0} 行|{0} 行|{0} سطر|Строк: {0}|{0} lignes|{0} Zeilen|{0} líneas',
'close':'@common.close|Close|关闭|關閉|閉じる|إغلاق|Закрыть|Fermer|Schließen|Cerrar',
'more':'More|更多|更多|その他|المزيد|Ещё|Plus|Mehr|Más',
'edit-sidebar':'Edit sidebar|编辑侧边栏|編輯側邊欄|サイドバーを編集|تعديل الشريط الجانبي|Изменить боковую панель|Modifier la barre latérale|Seitenleiste bearbeiten|Editar barra lateral',
'edit-sidebar-note':'Choose which items appear in your sidebar.|选择要在侧边栏中显示的项目。|選擇要在側邊欄中顯示的項目。|サイドバーに表示する項目を選択してください。|اختر العناصر التي تظهر في الشريط الجانبي.|Выберите, какие пункты показывать на боковой панели.|Choisissez les éléments affichés dans votre barre latérale.|Wählen Sie, welche Einträge in Ihrer Seitenleiste erscheinen.|Elige qué elementos aparecen en tu barra lateral.',
'done':'Done|完成|完成|完了|تم|Готово|Terminé|Fertig|Listo',
'search':'Search|搜索|搜尋|検索|بحث|Поиск|Rechercher|Suchen|Buscar',
'navigate':'Navigate|导航|瀏覽|移動|تنقل|Навигация|Naviguer|Navigieren|Navegar',
'open':'Open|打开|開啟|開く|فتح|Открыть|Ouvrir|Öffnen|Abrir',
'more-options':'More options|更多选项|更多選項|その他のオプション|خيارات إضافية|Другие параметры|Plus d’options|Weitere Optionen|Más opciones',
'more-options-for':'More options for {0}|“{0}”的更多选项|「{0}」的更多選項|{0} のその他のオプション|خيارات إضافية لـ {0}|Другие параметры для «{0}»|Plus d’options pour {0}|Weitere Optionen für {0}|Más opciones para {0}',
'rename-session':'{0}, rename session|{0}，重命名会话|{0}，重新命名工作階段|{0}、セッション名を変更|{0}، إعادة تسمية الجلسة|{0}, переименовать сеанс|{0}, renommer la session|{0}, Session umbenennen|{0}, cambiar nombre de la sesión',
'settings':'@commandCenter.nav.settings.title|Settings|设置|設定|設定|الإعدادات|Настройки|Paramètres|Einstellungen|Configuración',
'command-center':'@commandCenter.commandCenter|Command Center',
'manage-gateways':'@profiles.connectGateway|Manage gateways…',
'profiles':'@profiles.title|Profiles',
'gateway-local':'Local|本地|本機|ローカル|محلي|Локальный|Local|Lokal|Local',
'gateway-remote':'Remote|远程|遠端|リモート|بعيد|Удалённый|Distant|Remote|Remoto',
'gateway-cloud':'Cloud|云端|雲端|クラウド|سحابي|Облако|Cloud|Cloud|Nube',
'account-settings':'Account and settings|账户和设置|帳戶與設定|アカウントと設定|الحساب والإعدادات|Аккаунт и настройки|Compte et paramètres|Konto und Einstellungen|Cuenta y configuración',
'pane-terminal':'@sidebar.terminal|Terminal|终端|終端機|ターミナル|الطرفية|Терминал|Terminal|Terminal|Terminal',
'pane-browser':'Browser|浏览器|瀏覽器|ブラウザー|المتصفح|Браузер|Navigateur|Browser|Navegador',
'pane-sidechat':'Side chat|侧边聊天|側邊聊天|サイドチャット|دردشة جانبية|Боковой чат|Discussion latérale|Seitenchat|Chat lateral',
'nav-cron':'@sidebar.nav.cron|Scheduled jobs',
'view-options':'View options|视图选项|檢視選項|表示オプション|خيارات العرض|Параметры вида|Options d’affichage|Ansichtsoptionen|Opciones de vista',
'hide-right-sidebar':'Hide right sidebar|隐藏右侧边栏|隱藏右側邊欄|右サイドバーを非表示|إخفاء الشريط الجانبي الأيمن|Скрыть правую панель|Masquer la barre latérale droite|Rechte Seitenleiste ausblenden|Ocultar barra lateral derecha',
'show-right-sidebar':'Show right sidebar|显示右侧边栏|顯示右側邊欄|右サイドバーを表示|إظهار الشريط الجانبي الأيمن|Показать правую панель|Afficher la barre latérale droite|Rechte Seitenleiste einblenden|Mostrar barra lateral derecha',
'close-named':'Close {0}|关闭{0}|關閉{0}|{0} を閉じる|إغلاق {0}|Закрыть: {0}|Fermer {0}|{0} schließen|Cerrar {0}',
'side-panel':'Side panel|侧边面板|側邊面板|サイドパネル|اللوحة الجانبية|Боковая панель|Panneau latéral|Seitenbereich|Panel lateral',
'open-tabs':'Open tabs|打开的标签页|已開啟的分頁|開いているタブ|علامات التبويب المفتوحة|Открытые вкладки|Onglets ouverts|Geöffnete Tabs|Pestañas abiertas',
'add-panel':'Add a panel|添加面板|新增面板|パネルを追加|إضافة لوحة|Добавить панель|Ajouter un panneau|Bereich hinzufügen|Añadir un panel',
'your-name':'Your name|你的名字|你的名字|あなたの名前|اسمك|Ваше имя|Votre nom|Ihr Name|Tu nombre',
'your-name-hint':'The greeting on a new conversation uses it. It stays on this computer.|新对话的问候语会用到它。它只保存在这台电脑上。|新對話的問候語會用到它。它只保存在這台電腦上。|新しい会話のあいさつに使われます。このコンピューターにのみ保存されます。|تستخدمه التحية في المحادثة الجديدة. ويبقى على هذا الكمبيوتر.|Используется в приветствии нового разговора. Хранится только на этом компьютере.|Le message d’accueil d’une nouvelle conversation l’utilise. Il reste sur cet ordinateur.|Die Begrüßung in einer neuen Unterhaltung verwendet ihn. Er bleibt auf diesem Computer.|El saludo de una conversación nueva lo usa. Se queda en este equipo.',
'name':'Name|名字|名字|名前|الاسم|Имя|Nom|Name|Nombre',
'clear':'Clear|清除|清除|クリア|مسح|Очистить|Effacer|Löschen|Borrar',
'save':'Save|保存|儲存|保存|حفظ|Сохранить|Enregistrer|Speichern|Guardar',
'name-separator':', |，|，|、|، |, |, |, |, ',
'greet-plain-0':'What’s up next{0}?|接下来做什么{0}？|接下來做什麼{0}？|次は何をしましょう{0}？|ما التالي{0}؟|Что дальше{0}?|Quelle est la suite{0} ?|Was steht als Nächstes an{0}?|¿Qué sigue{0}?',
'greet-plain-1':'Where should we start{0}?|我们从哪里开始{0}？|我們從哪裡開始{0}？|どこから始めましょう{0}？|من أين نبدأ{0}؟|С чего начнём{0}?|Par où commencer{0} ?|Womit fangen wir an{0}?|¿Por dónde empezamos{0}?',
'greet-plain-2':'What are we building{0}?|我们要构建什么{0}？|我們要打造什麼{0}？|何を作りましょう{0}？|ماذا سنبني{0}؟|Что будем создавать{0}?|Que construisons-nous{0} ?|Was bauen wir{0}?|¿Qué vamos a construir{0}?',
'greet-plain-3':'How can I help{0}?|有什么可以帮你{0}？|有什麼可以幫你{0}？|何をお手伝いしましょう{0}？|كيف يمكنني المساعدة{0}؟|Чем помочь{0}?|Comment puis-je aider{0} ?|Wie kann ich helfen{0}?|¿En qué puedo ayudar{0}?',
'greet-plain-4':'Ready when you are{0}|随时准备好了{0}|隨時準備好了{0}|いつでもどうぞ{0}|جاهز متى شئت{0}|Готов, когда будете готовы{0}|Prêt quand vous l’êtes{0}|Bereit, wenn Sie es sind{0}|Listo cuando quieras{0}',
'greet-morning-0':'Good morning{0}|早上好{0}|早安{0}|おはようございます{0}|صباح الخير{0}|Доброе утро{0}|Bonjour{0}|Guten Morgen{0}|Buenos días{0}',
'greet-morning-1':'Morning{0}. Coffee and a plan?|早{0}。来杯咖啡，定个计划？|早{0}。來杯咖啡，訂個計畫？|おはよう{0}。コーヒーと計画はいかが？|صباح الخير{0}. قهوة وخطة؟|Утро{0}. Кофе и план?|Bonjour{0}. Un café et un plan ?|Morgen{0}. Kaffee und ein Plan?|Buen día{0}. ¿Café y un plan?',
'greet-afternoon-0':'Good afternoon{0}|下午好{0}|午安{0}|こんにちは{0}|مساء الخير{0}|Добрый день{0}|Bon après-midi{0}|Guten Tag{0}|Buenas tardes{0}',
'greet-afternoon-1':'Afternoon{0}. What’s on the list?|下午好{0}。清单上有什么？|午安{0}。清單上有什麼？|こんにちは{0}。今日のリストは？|مساء الخير{0}. ما الذي على القائمة؟|Добрый день{0}. Что в списке?|Bon après-midi{0}. Qu’y a-t-il sur la liste ?|Hallo{0}. Was steht auf der Liste?|Buenas tardes{0}. ¿Qué hay en la lista?',
'greet-evening-0':'Good evening{0}|晚上好{0}|晚上好{0}|こんばんは{0}|مساء الخير{0}|Добрый вечер{0}|Bonsoir{0}|Guten Abend{0}|Buenas noches{0}',
'greet-evening-1':'Evening session{0}?|晚间工作时间{0}？|晚間工作時間{0}？|夜の作業ですか{0}？|جلسة مسائية{0}؟|Вечерняя сессия{0}?|Session du soir{0} ?|Abendschicht{0}?|¿Sesión nocturna{0}?',
'greet-night-0':'Up late{0}?|熬夜了{0}？|熬夜了{0}？|夜更かしですか{0}？|سهران{0}؟|Не спится{0}?|Encore debout{0} ?|Noch wach{0}?|¿Despierto hasta tarde{0}?',
'greet-night-1':'Burning the midnight oil{0}?|挑灯夜战{0}？|挑燈夜戰{0}？|深夜作業ですか{0}？|تعمل حتى منتصف الليل{0}؟|Работаете допоздна{0}?|On travaille tard{0} ?|Nachtschicht{0}?|¿Trabajando hasta medianoche{0}?',
'greet-spring-0':'Fresh start{0}?|新的开始{0}？|新的開始{0}？|新しいスタートですか{0}？|بداية جديدة{0}؟|Новое начало{0}?|Un nouveau départ{0} ?|Neuanfang{0}?|¿Un nuevo comienzo{0}?',
'greet-spring-1':'Something new to grow{0}?|有什么新东西要培育{0}？|有什麼新東西要培育{0}？|何か新しく育てますか{0}？|شيء جديد لننمّيه{0}؟|Вырастим что-то новое{0}?|Quelque chose de nouveau à faire pousser{0} ?|Etwas Neues zum Wachsen{0}?|¿Algo nuevo que cultivar{0}?',
'greet-summer-0':'Sunny day for shipping{0}?|阳光正好，适合发布{0}？|陽光正好，適合發布{0}？|リリース日和ですね{0}？|يوم مشمس للإطلاق{0}؟|Солнечный день для релиза{0}?|Une belle journée pour livrer{0} ?|Sonniger Tag zum Ausliefern{0}?|¿Día soleado para lanzar{0}?',
'greet-summer-1':'What’s cooking this summer{0}?|这个夏天在忙什么{0}？|這個夏天在忙什麼{0}？|この夏は何を作りますか{0}？|ما الذي تحضّره هذا الصيف{0}؟|Что готовим этим летом{0}?|Qu’est-ce qui mijote cet été{0} ?|Was brutzelt diesen Sommer{0}?|¿Qué se cocina este verano{0}?',
'greet-autumn-0':'Cozy coding weather{0}|适合写代码的惬意天气{0}|適合寫程式的愜意天氣{0}|コーディング日和ですね{0}|طقس مريح للبرمجة{0}|Уютная погода для кода{0}|Un temps idéal pour coder{0}|Gemütliches Coding-Wetter{0}|Clima perfecto para programar{0}',
'greet-autumn-1':'What shall we harvest today{0}?|今天收获点什么{0}？|今天收穫點什麼{0}？|今日は何を収穫しましょう{0}？|ماذا سنحصد اليوم{0}؟|Что пожнём сегодня{0}?|Que récoltons-nous aujourd’hui{0} ?|Was ernten wir heute{0}?|¿Qué cosechamos hoy{0}?',
'greet-winter-0':'Warm up with a task{0}?|用一个任务暖暖身{0}？|用一個任務暖暖身{0}？|タスクで温まりましょうか{0}？|نتدفأ بمهمة{0}؟|Согреемся задачей{0}?|On se réchauffe avec une tâche{0} ?|Mit einer Aufgabe aufwärmen{0}?|¿Entramos en calor con una tarea{0}?',
'greet-winter-1':'Snowed in with a project{0}?|被雪困住，正好做项目{0}？|被雪困住，正好做專案{0}？|雪ごもりでプロジェクトですか{0}？|محاصر بالثلج مع مشروع{0}؟|Занесло снегом вместе с проектом{0}?|Coincé par la neige avec un projet{0} ?|Eingeschneit mit einem Projekt{0}?|¿Atrapado por la nieve con un proyecto{0}?',
'greet-halloween-0':'Something spooky to build{0}?|来做点吓人的东西{0}？|來做點嚇人的東西{0}？|何か不気味なものを作りますか{0}？|شيء مخيف لنبنيه{0}؟|Соберём что-нибудь жуткое{0}?|Quelque chose d’effrayant à construire{0} ?|Etwas Gruseliges bauen{0}?|¿Algo terrorífico que construir{0}?',
'greet-halloween-1':'Trick or treat{0}?|不给糖就捣蛋{0}？|不給糖就搗蛋{0}？|トリック・オア・トリート{0}？|خدعة أم حلوى{0}؟|Сладость или гадость{0}?|Un bonbon ou un sort{0} ?|Süßes oder Saures{0}?|¿Truco o trato{0}?',
'greet-christmas-0':'Happy holidays{0}|节日快乐{0}|節日快樂{0}|良い休暇を{0}|عطلة سعيدة{0}|С праздниками{0}|Joyeuses fêtes{0}|Frohe Feiertage{0}|Felices fiestas{0}',
'greet-christmas-1':'What’s on the wish list{0}?|愿望清单上有什么{0}？|願望清單上有什麼{0}？|ウィッシュリストには何がありますか{0}？|ما الذي على قائمة الأمنيات{0}؟|Что в списке желаний{0}?|Qu’y a-t-il sur la liste de souhaits{0} ?|Was steht auf der Wunschliste{0}?|¿Qué hay en la lista de deseos{0}?',
'greet-newyear-0':'One more before midnight{0}?|午夜前再来一个{0}？|午夜前再來一個{0}？|年越し前にもう一つ{0}？|واحدة أخرى قبل منتصف الليل{0}؟|Ещё одну до полуночи{0}?|Encore une avant minuit{0} ?|Noch eins vor Mitternacht{0}?|¿Una más antes de medianoche{0}?',
'greet-newyear-1':'Happy New Year{0}! What’s first?|新年快乐{0}！先做什么？|新年快樂{0}！先做什麼？|あけましておめでとうございます{0}！まず何から？|سنة جديدة سعيدة{0}! بماذا نبدأ؟|С Новым годом{0}! С чего начнём?|Bonne année{0} ! Par quoi commencer ?|Frohes neues Jahr{0}! Was zuerst?|¡Feliz Año Nuevo{0}! ¿Qué va primero?',
'Composer width':'Composer width|输入框宽度|輸入框寬度|入力欄の幅|عرض مربع الكتابة|Ширина поля ввода|Largeur du champ de saisie|Breite des Eingabefelds|Ancho del cuadro de texto',
'Pinned user messages':'Pinned user messages|固定用户消息|固定使用者訊息|ユーザーメッセージを固定|تثبيت رسائل المستخدم|Закреплённые сообщения пользователя|Messages utilisateur épinglés|Angeheftete Benutzernachrichten|Mensajes de usuario fijados',
'Clean transcript':'Clean transcript|简洁对话记录|簡潔對話記錄|すっきりしたトランスクリプト|نص محادثة مرتّب|Чистая расшифровка|Transcription épurée|Aufgeräumtes Protokoll|Transcripción limpia',
'ASCII backdrop':'ASCII backdrop|ASCII 背景|ASCII 背景|ASCII 背景|خلفية ASCII|ASCII-фон|Arrière-plan ASCII|ASCII-Hintergrund|Fondo ASCII',
'Not set':'Not set|未设置|未設定|未設定|غير محدد|Не задано|Non défini|Nicht festgelegt|Sin definir',
'Change…':'Change…|更改…|變更…|変更…|تغيير…|Изменить…|Modifier…|Ändern…|Cambiar…',
'On':'On|开|開|オン|تشغيل|Вкл.|Activé|An|Activado',
'Off':'Off|关|關|オフ|إيقاف|Выкл.|Désactivé|Aus|Desactivado',
'Automatic':'Automatic|自动|自動|自動|تلقائي|Автоматически|Automatique|Automatisch|Automático',
'Left':'Left|左|左|左|يسار|Слева|Gauche|Links|Izquierda',
'Right':'Right|右|右|右|يمين|Справа|Droite|Rechts|Derecha',
'File tree position':'File tree position|文件树位置|檔案樹位置|ファイルツリーの位置|موضع شجرة الملفات|Положение дерева файлов|Position de l’arborescence|Position des Dateibaums|Posición del árbol de archivos',
'Preview tabs':'Preview tabs|预览标签页|預覽分頁|プレビュータブ|علامات تبويب المعاينة|Вкладки предпросмотра|Onglets d’aperçu|Vorschau-Tabs|Pestañas de vista previa',
'Auto save':'Auto save|自动保存|自動儲存|自動保存|حفظ تلقائي|Автосохранение|Enregistrement automatique|Automatisch speichern|Guardado automático',
'Tab key indents':'Tab key indents|Tab 键缩进|Tab 鍵縮排|Tab キーでインデント|مفتاح Tab للمسافة البادئة|Отступ клавишей Tab|La touche Tab indente|Tab-Taste rückt ein|La tecla Tab sangra',
'Word wrap':'Word wrap|自动换行|自動換行|折り返し|التفاف النص|Перенос строк|Retour à la ligne|Zeilenumbruch|Ajuste de línea',
'Indent guides':'Indent guides|缩进参考线|縮排參考線|インデントガイド|أدلة المسافة البادئة|Направляющие отступов|Guides d’indentation|Einrückungshilfslinien|Guías de sangría',
'Show whitespace':'Show whitespace|显示空白字符|顯示空白字元|空白文字を表示|إظهار المسافات|Показывать пробелы|Afficher les espaces|Leerzeichen anzeigen|Mostrar espacios en blanco',
'Scroll past end':'Scroll past end|滚动超过末尾|捲動超過結尾|末尾を越えてスクロール|التمرير بعد النهاية|Прокрутка за конец|Défiler après la fin|Über das Ende hinaus scrollen|Desplazar más allá del final',
'Tab size':'Tab size|制表符宽度|定位字元寬度|タブのサイズ|حجم علامة الجدولة|Размер табуляции|Taille de tabulation|Tabgröße|Tamaño de tabulación',
'Cursor style':'Cursor style|光标样式|游標樣式|カーソルのスタイル|نمط المؤشر|Стиль курсора|Style du curseur|Cursorstil|Estilo del cursor',
'Block':'Block|块|區塊|ブロック|كتلة|Блок|Bloc|Block|Bloque',
'Bar':'Bar|竖线|直線|バー|شريط|Черта|Barre|Balken|Barra',
'Underline':'Underline|下划线|底線|下線|تسطير|Подчёркивание|Souligné|Unterstrich|Subrayado',
'Blink cursor':'Blink cursor|光标闪烁|游標閃爍|カーソルを点滅|وميض المؤشر|Мигающий курсор|Curseur clignotant|Cursor blinkt|Cursor parpadeante',
'Copy on select':'Copy on select|选中即复制|選取即複製|選択時にコピー|النسخ عند التحديد|Копировать при выделении|Copier à la sélection|Beim Markieren kopieren|Copiar al seleccionar',
'Scrollback':'Scrollback|回滚行数|回捲行數|スクロールバック|سجل التمرير|Прокрутка назад|Historique de défilement|Scrollback|Historial de desplazamiento',
'File list position':'File list position|文件列表位置|檔案清單位置|ファイル一覧の位置|موضع قائمة الملفات|Положение списка файлов|Position de la liste des fichiers|Position der Dateiliste|Posición de la lista de archivos',
'Group files by folder':'Group files by folder|按文件夹分组文件|依資料夾分組檔案|フォルダーごとにファイルをグループ化|تجميع الملفات حسب المجلد|Группировать файлы по папкам|Grouper les fichiers par dossier|Dateien nach Ordner gruppieren|Agrupar archivos por carpeta',
'Separate test, build, and generated files':'Separate test, build, and generated files|单独列出测试、构建和生成的文件|分開列出測試、建置和產生的檔案|テスト、ビルド、生成ファイルを分ける|فصل ملفات الاختبار والبناء والملفات المولَّدة|Отделять тестовые, сборочные и сгенерированные файлы|Séparer les fichiers de test, de build et générés|Test-, Build- und generierte Dateien trennen|Separar archivos de prueba, compilación y generados',
'Side by side':'Side by side|并排|並排|左右に並べる|جنبًا إلى جنب|Рядом|Côte à côte|Nebeneinander|En paralelo',
'Highlight changed words':'Highlight changed words|高亮更改的词|醒目提示變更的字詞|変更された単語を強調|تمييز الكلمات المتغيرة|Выделять изменённые слова|Surligner les mots modifiés|Geänderte Wörter hervorheben|Resaltar palabras cambiadas',
'Hide whitespace changes':'Hide whitespace changes|隐藏空白更改|隱藏空白變更|空白の変更を非表示|إخفاء تغييرات المسافات|Скрывать изменения пробелов|Masquer les modifications d’espaces|Leerzeichenänderungen ausblenden|Ocultar cambios de espacios',
'Hermes view':'Hermes view|Hermes 视图|Hermes 檢視|Hermes ビュー|عرض Hermes|Вид Hermes|Vue Hermes|Hermes-Ansicht|Vista de Hermes',
'Binary file':'Binary file|二进制文件|二進位檔案|バイナリファイル|ملف ثنائي|Двоичный файл|Fichier binaire|Binärdatei|Archivo binario',
'Made executable':'Made executable|已设为可执行|已設為可執行|実行可能に変更|أصبح قابلًا للتنفيذ|Сделан исполняемым|Rendu exécutable|Ausführbar gemacht|Ahora es ejecutable',
'No longer executable':'No longer executable|不再可执行|不再可執行|実行不可に変更|لم يعد قابلًا للتنفيذ|Больше не исполняемый|N’est plus exécutable|Nicht mehr ausführbar|Ya no es ejecutable',
'Renamed from {0}':'Renamed from {0}|重命名自 {0}|重新命名自 {0}|{0} から名前を変更|أُعيدت تسميته من {0}|Переименован из {0}|Renommé depuis {0}|Umbenannt von {0}|Renombrado desde {0}',
'Could not load this diff.':'Could not load this diff.|无法加载此差异。|無法載入此差異。|この差分を読み込めませんでした。|تعذّر تحميل هذا الفرق.|Не удалось загрузить этот дифф.|Impossible de charger ce diff.|Dieser Diff konnte nicht geladen werden.|No se pudo cargar este diff.',
'Image file':'Image file|图像文件|影像檔案|画像ファイル|ملف صورة|Файл изображения|Fichier image|Bilddatei|Archivo de imagen',
'No text changes':'No text changes|没有文本更改|沒有文字變更|テキストの変更はありません|لا توجد تغييرات نصية|Нет текстовых изменений|Aucune modification de texte|Keine Textänderungen|Sin cambios de texto',
'View image':'View image|查看图像|檢視影像|画像を表示|عرض الصورة|Показать изображение|Afficher l’image|Bild anzeigen|Ver imagen',
'Test files':'Test files|测试文件|測試檔案|テストファイル|ملفات الاختبار|Тестовые файлы|Fichiers de test|Testdateien|Archivos de prueba',
'Build files':'Build files|构建文件|建置檔案|ビルドファイル|ملفات البناء|Файлы сборки|Fichiers de build|Build-Dateien|Archivos de compilación',
'Generated files':'Generated files|生成的文件|產生的檔案|生成されたファイル|الملفات المولَّدة|Сгенерированные файлы|Fichiers générés|Generierte Dateien|Archivos generados',
'Hide files':'Hide files|隐藏文件|隱藏檔案|ファイルを非表示|إخفاء الملفات|Скрыть файлы|Masquer les fichiers|Dateien ausblenden|Ocultar archivos',
'Show files':'Show files|显示文件|顯示檔案|ファイルを表示|إظهار الملفات|Показать файлы|Afficher les fichiers|Dateien anzeigen|Mostrar archivos',
'Go to file':'Go to file|转到文件|前往檔案|ファイルへ移動|الانتقال إلى ملف|Перейти к файлу|Aller au fichier|Zu Datei wechseln|Ir al archivo',
'More actions':'More actions|更多操作|更多動作|その他の操作|إجراءات إضافية|Другие действия|Plus d’actions|Weitere Aktionen|Más acciones',
'Close Changes':'Close Changes|关闭更改|關閉變更|変更を閉じる|إغلاق التغييرات|Закрыть изменения|Fermer les modifications|Änderungen schließen|Cerrar cambios',
'Changed files':'Changed files|已更改的文件|已變更的檔案|変更されたファイル|الملفات المتغيرة|Изменённые файлы|Fichiers modifiés|Geänderte Dateien|Archivos cambiados',
'Resize file list':'Resize file list|调整文件列表大小|調整檔案清單大小|ファイル一覧のサイズを変更|تغيير حجم قائمة الملفات|Изменить размер списка файлов|Redimensionner la liste des fichiers|Dateiliste anpassen|Cambiar tamaño de la lista de archivos',
'Whitespace only':'Whitespace only|仅空白字符|僅空白字元|空白のみ|مسافات فقط|Только пробелы|Espaces uniquement|Nur Leerzeichen|Solo espacios',
'Loading changes':'Loading changes|正在加载更改|正在載入變更|変更を読み込み中|جارٍ تحميل التغييرات|Загрузка изменений|Chargement des modifications|Änderungen werden geladen|Cargando cambios',
'Couldn’t load the changes':'Couldn’t load the changes|无法加载更改|無法載入變更|変更を読み込めませんでした|تعذّر تحميل التغييرات|Не удалось загрузить изменения|Impossible de charger les modifications|Die Änderungen konnten nicht geladen werden|No se pudieron cargar los cambios',
'Try again':'Try again|重试|重試|再試行|حاول مرة أخرى|Повторить|Réessayer|Erneut versuchen|Reintentar',
'Changes need a Git repository':'Changes need a Git repository|更改需要 Git 仓库|變更需要 Git 儲存庫|変更には Git リポジトリが必要です|تتطلب التغييرات مستودع Git|Для изменений нужен Git-репозиторий|Les modifications nécessitent un dépôt Git|Änderungen benötigen ein Git-Repository|Los cambios necesitan un repositorio Git',
'None was found for this session, or its folder couldn’t be reached.':'None was found for this session, or its folder couldn’t be reached.|未找到此会话的仓库，或无法访问其文件夹。|找不到此工作階段的儲存庫，或無法存取其資料夾。|このセッションのリポジトリが見つからないか、フォルダーにアクセスできませんでした。|لم يُعثر على مستودع لهذه الجلسة، أو تعذّر الوصول إلى مجلدها.|Для этого сеанса репозиторий не найден, или его папка недоступна.|Aucun dépôt trouvé pour cette session, ou son dossier est inaccessible.|Für diese Session wurde keins gefunden, oder ihr Ordner war nicht erreichbar.|No se encontró ninguno para esta sesión o no se pudo acceder a su carpeta.',
'No uncommitted changes':'No uncommitted changes|没有未提交的更改|沒有未提交的變更|コミットされていない変更はありません|لا توجد تغييرات غير مُودَعة|Нет незафиксированных изменений|Aucune modification non validée|Keine nicht committeten Änderungen|No hay cambios sin confirmar',
'No changes to show':'No changes to show|没有可显示的更改|沒有可顯示的變更|表示する変更はありません|لا توجد تغييرات لعرضها|Нет изменений для показа|Aucune modification à afficher|Keine Änderungen vorhanden|No hay cambios que mostrar',
'Uncommitted changes':'Uncommitted changes|未提交的更改|未提交的變更|コミットされていない変更|تغييرات غير مُودَعة|Незафиксированные изменения|Modifications non validées|Nicht committete Änderungen|Cambios sin confirmar',
'working tree':'working tree|工作树|工作樹|作業ツリー|شجرة العمل|рабочее дерево|arbre de travail|Arbeitsverzeichnis|árbol de trabajo',
'Diff scope: {0}':'Diff scope: {0}|差异范围：{0}|差異範圍：{0}|差分の範囲: {0}|نطاق الفرق: {0}|Область сравнения: {0}|Portée du diff : {0}|Diff-Bereich: {0}|Alcance del diff: {0}',
'Files are collapsed for large diffs. Select a file to expand it.':'Files are collapsed for large diffs. Select a file to expand it.|大型差异中的文件已折叠。选择一个文件即可展开。|大型差異中的檔案已摺疊。選取檔案即可展開。|大きな差分ではファイルが折りたたまれています。ファイルを選択すると展開されます。|تُطوى الملفات في الفروق الكبيرة. حدّد ملفًا لتوسيعه.|В больших диффах файлы свёрнуты. Выберите файл, чтобы развернуть его.|Les fichiers sont réduits pour les gros diffs. Sélectionnez un fichier pour le développer.|Bei großen Diffs sind Dateien eingeklappt. Wählen Sie eine Datei aus, um sie aufzuklappen.|Los archivos se contraen en diffs grandes. Selecciona un archivo para expandirlo.',
'Open file':'Open file|打开文件|開啟檔案|ファイルを開く|فتح الملف|Открыть файл|Ouvrir le fichier|Datei öffnen|Abrir archivo',
'Search branches':'Search branches|搜索分支|搜尋分支|ブランチを検索|البحث في الفروع|Поиск веток|Rechercher des branches|Branches durchsuchen|Buscar ramas',
'Couldn’t load branches':'Couldn’t load branches|无法加载分支|無法載入分支|ブランチを読み込めませんでした|تعذّر تحميل الفروع|Не удалось загрузить ветки|Impossible de charger les branches|Branches konnten nicht geladen werden|No se pudieron cargar las ramas',
'Loading branches…':'Loading branches…|正在加载分支…|正在載入分支…|ブランチを読み込み中…|جارٍ تحميل الفروع…|Загрузка веток…|Chargement des branches…|Branches werden geladen…|Cargando ramas…',
'No branches match':'No branches match|没有匹配的分支|沒有相符的分支|一致するブランチはありません|لا توجد فروع مطابقة|Нет подходящих веток|Aucune branche ne correspond|Keine passenden Branches|Ninguna rama coincide',
'All changes':'All changes|所有更改|所有變更|すべての変更|كل التغييرات|Все изменения|Toutes les modifications|Alle Änderungen|Todos los cambios',
'vs {0}':'vs {0}|对比 {0}|對比 {0}|{0} と比較|مقابل {0}|против {0}|vs {0}|vs. {0}|vs. {0}',
'Compare against':'Compare against|比较对象|比較對象|比較対象|المقارنة مع|Сравнить с|Comparer à|Vergleichen mit|Comparar con',
'Needs a wider pane':'Needs a wider pane|需要更宽的面板|需要更寬的面板|ペインの幅が足りません|يحتاج إلى لوحة أعرض|Нужна более широкая панель|Nécessite un volet plus large|Benötigt einen breiteren Bereich|Necesita un panel más ancho',
'Refresh':'@common.refresh|Refresh',
'Collapse all files':'Collapse all files|折叠所有文件|摺疊所有檔案|すべてのファイルを折りたたむ|طي كل الملفات|Свернуть все файлы|Réduire tous les fichiers|Alle Dateien einklappen|Contraer todos los archivos',
'Expand all files':'Expand all files|展开所有文件|展開所有檔案|すべてのファイルを展開|توسيع كل الملفات|Развернуть все файлы|Développer tous les fichiers|Alle Dateien aufklappen|Expandir todos los archivos',
'This diff is too large to expand at once. Select a file to expand it.':'This diff is too large to expand at once. Select a file to expand it.|此差异太大，无法一次展开。选择一个文件即可展开。|此差異太大，無法一次展開。選取檔案即可展開。|この差分は大きすぎて一度に展開できません。ファイルを選択すると展開されます。|هذا الفرق كبير جدًا لتوسيعه دفعة واحدة. حدّد ملفًا لتوسيعه.|Этот дифф слишком велик, чтобы развернуть его целиком. Выберите файл, чтобы развернуть его.|Ce diff est trop volumineux pour tout développer. Sélectionnez un fichier pour le développer.|Dieser Diff ist zu groß, um alles aufzuklappen. Wählen Sie eine Datei aus, um sie aufzuklappen.|Este diff es demasiado grande para expandirlo de una vez. Selecciona un archivo para expandirlo.',
'Copy path':'@fileMenu.copyPath|Copy path',
'Search changed files':'Search changed files|搜索已更改的文件|搜尋已變更的檔案|変更されたファイルを検索|البحث في الملفات المتغيرة|Поиск изменённых файлов|Rechercher dans les fichiers modifiés|Geänderte Dateien durchsuchen|Buscar archivos cambiados',
'{0} more files. Keep typing to narrow.':'{0} more files. Keep typing to narrow.|还有 {0} 个文件。继续输入以缩小范围。|還有 {0} 個檔案。繼續輸入以縮小範圍。|ほか {0} 件のファイル。入力を続けて絞り込んでください。|{0} ملفات أخرى. تابع الكتابة لتضييق النتائج.|Ещё файлов: {0}. Продолжайте вводить, чтобы сузить поиск.|{0} fichiers de plus. Continuez à taper pour affiner.|{0} weitere Dateien. Tippen Sie weiter, um einzugrenzen.|{0} archivos más. Sigue escribiendo para acotar.',
'Searching…':'Searching…|正在搜索…|正在搜尋…|検索中…|جارٍ البحث…|Поиск…|Recherche…|Wird gesucht…|Buscando…',
'Filter files':'Filter files|筛选文件|篩選檔案|ファイルを絞り込む|تصفية الملفات|Фильтр файлов|Filtrer les fichiers|Dateien filtern|Filtrar archivos',
'Filter files…':'Filter files…|筛选文件…|篩選檔案…|ファイルを絞り込む…|تصفية الملفات…|Фильтр файлов…|Filtrer les fichiers…|Dateien filtern…|Filtrar archivos…',
'Matching files':'Matching files|匹配的文件|相符的檔案|一致するファイル|الملفات المطابقة|Подходящие файлы|Fichiers correspondants|Passende Dateien|Archivos coincidentes',
'Edit':'Edit|编辑|編輯|編集|تعديل|Изменить|Modifier|Bearbeiten|Editar',
'More tabs':'More tabs|更多标签页|更多分頁|その他のタブ|علامات تبويب إضافية|Другие вкладки|Plus d’onglets|Weitere Tabs|Más pestañas',
'Show file tree':'Show file tree|显示文件树|顯示檔案樹|ファイルツリーを表示|إظهار شجرة الملفات|Показать дерево файлов|Afficher l’arborescence|Dateibaum anzeigen|Mostrar árbol de archivos',
'No matching files':'No matching files|没有匹配的文件|沒有相符的檔案|一致するファイルはありません|لا توجد ملفات مطابقة|Нет подходящих файлов|Aucun fichier correspondant|Keine passenden Dateien|No hay archivos coincidentes',
'Update available':'Update available|有可用更新|有可用更新|アップデートがあります|يتوفر تحديث|Доступно обновление|Mise à jour disponible|Update verfügbar|Actualización disponible',
'Update available: {0}':'Update available: {0}|有可用更新：{0}|有可用更新：{0}|アップデートがあります: {0}|يتوفر تحديث: {0}|Доступно обновление: {0}|Mise à jour disponible : {0}|Update verfügbar: {0}|Actualización disponible: {0}',
'Updating Hermes…':'Updating Hermes…|正在更新 Hermes…|正在更新 Hermes…|Hermes を更新中…|جارٍ تحديث Hermes…|Обновление Hermes…|Mise à jour de Hermes…|Hermes wird aktualisiert…|Actualizando Hermes…',
'Backend update available':'Backend update available|有可用的后端更新|有可用的後端更新|バックエンドのアップデートがあります|يتوفر تحديث للخادم الخلفي|Доступно обновление бэкенда|Mise à jour du backend disponible|Backend-Update verfügbar|Actualización del backend disponible',
'Updating backend…':'Updating backend…|正在更新后端…|正在更新後端…|バックエンドを更新中…|جارٍ تحديث الخادم الخلفي…|Обновление бэкенда…|Mise à jour du backend…|Backend wird aktualisiert…|Actualizando backend…',
'App update available':'App update available|有可用的应用更新|有可用的應用程式更新|アプリのアップデートがあります|يتوفر تحديث للتطبيق|Доступно обновление приложения|Mise à jour de l’app disponible|App-Update verfügbar|Actualización de la app disponible',
'Updating app…':'Updating app…|正在更新应用…|正在更新應用程式…|アプリを更新中…|جارٍ تحديث التطبيق…|Обновление приложения…|Mise à jour de l’app…|App wird aktualisiert…|Actualizando app…',
'Messaging platforms':'@shell.gatewayMenu.messagingPlatforms|Messaging platforms|消息平台|訊息平台|メッセージングプラットフォーム|منصات المراسلة|Платформы сообщений|Plateformes de messagerie|Messaging-Plattformen|Plataformas de mensajería',
'Messaging gateway':'Messaging gateway|消息网关|訊息閘道|メッセージングゲートウェイ|بوابة المراسلة|Шлюз сообщений|Gateway de messagerie|Messaging-Gateway|Gateway de mensajería',
'Stopped':'Stopped|已停止|已停止|停止中|متوقف|Остановлен|Arrêté|Gestoppt|Detenido',
'Unknown':'Unknown|未知|未知|不明|غير معروف|Неизвестно|Inconnu|Unbekannt|Desconocido',
'No background tasks':'No background tasks|没有后台任务|沒有背景工作|バックグラウンドタスクはありません|لا توجد مهام في الخلفية|Нет фоновых задач|Aucune tâche en arrière-plan|Keine Hintergrundaufgaben|No hay tareas en segundo plano',
'Subagents and background commands from this session show here.':'Subagents and background commands from this session show here.|此会话的子代理和后台命令会显示在这里。|此工作階段的子代理和背景命令會顯示在這裡。|このセッションのサブエージェントとバックグラウンドコマンドがここに表示されます。|تظهر هنا الوكلاء الفرعيون والأوامر الخلفية لهذه الجلسة.|Здесь появляются субагенты и фоновые команды этого сеанса.|Les sous-agents et commandes en arrière-plan de cette session s’affichent ici.|Subagenten und Hintergrundbefehle dieser Session erscheinen hier.|Los subagentes y comandos en segundo plano de esta sesión aparecen aquí.',
'Stop':'@assistant.thread.stop|Stop|停止|停止|停止|إيقاف|Стоп|Arrêter|Stopp|Detener',
'Ask a side question':'Ask a side question|提一个旁支问题|提一個旁支問題|サイドで質問する|اطرح سؤالًا جانبيًا|Задайте вопрос в стороне|Posez une question à part|Eine Nebenfrage stellen|Haz una pregunta aparte',
'Side question':'Side question|旁支问题|旁支問題|サイドの質問|سؤال جانبي|Вопрос в стороне|Question à part|Nebenfrage|Pregunta aparte',
'Send':'Send|发送|傳送|送信|إرسال|Отправить|Envoyer|Senden|Enviar',
'Ask about this session. The answer comes from what it already knows and stays out of the conversation.':'Ask about this session. The answer comes from what it already knows and stays out of the conversation.|询问关于此会话的问题。回答基于它已知的内容，不会进入对话。|詢問關於此工作階段的問題。回答根據它已知的內容，不會進入對話。|このセッションについて質問できます。回答はセッションが既に知っている内容から作られ、会話には入りません。|اسأل عن هذه الجلسة. تأتي الإجابة مما تعرفه بالفعل وتبقى خارج المحادثة.|Спросите об этом сеансе. Ответ основан на том, что он уже знает, и не попадает в разговор.|Posez une question sur cette session. La réponse vient de ce qu’elle sait déjà et reste hors de la conversation.|Fragen Sie zu dieser Session. Die Antwort stammt aus dem, was sie bereits weiß, und bleibt außerhalb der Unterhaltung.|Pregunta sobre esta sesión. La respuesta sale de lo que ya sabe y queda fuera de la conversación.',
'Send a message first: a side chat asks about a started session.':'Send a message first: a side chat asks about a started session.|请先发送一条消息：侧边聊天针对已开始的会话提问。|請先傳送一則訊息：側邊聊天針對已開始的工作階段提問。|先にメッセージを送信してください。サイドチャットは開始済みのセッションについて質問します。|أرسل رسالة أولًا: الدردشة الجانبية تسأل عن جلسة بدأت بالفعل.|Сначала отправьте сообщение: боковой чат спрашивает о начатом сеансе.|Envoyez d’abord un message : la discussion latérale porte sur une session commencée.|Senden Sie zuerst eine Nachricht: Ein Seitenchat fragt zu einer gestarteten Session.|Envía primero un mensaje: el chat lateral pregunta sobre una sesión iniciada.',
'No answer came back.':'No answer came back.|没有收到回答。|沒有收到回答。|回答が返ってきませんでした。|لم تصل أي إجابة.|Ответ не пришёл.|Aucune réponse n’est revenue.|Es kam keine Antwort zurück.|No llegó ninguna respuesta.',
'Annotate':'@preview.web.annotate|Annotate|标注|標註|注釈|إضافة تعليقات|Аннотировать|Annoter|Annotieren|Anotar',
'Select element':'Select element|选择元素|選取元素|要素を選択|تحديد عنصر|Выбрать элемент|Sélectionner un élément|Element auswählen|Seleccionar elemento',
'Draw':'Draw|绘制|繪製|描画|رسم|Рисовать|Dessiner|Zeichnen|Dibujar',
'Shapes':'Shapes|形状|形狀|図形|الأشكال|Фигуры|Formes|Formen|Formas',
'Text':'Text|文本|文字|テキスト|نص|Текст|Texte|Text|Texto',
'Color':'Color|颜色|顏色|色|اللون|Цвет|Couleur|Farbe|Color',
'Stroke width':'Stroke width|线条粗细|線條粗細|線の太さ|سُمك الخط|Толщина линии|Épaisseur du trait|Strichstärke|Grosor del trazo',
'Add to chat':'@rightSidebar.addToChat|Add to chat|添加到对话|新增至聊天|チャットに追加|إضافة للمحادثة|Добавить в чат|Ajouter à la conversation|Zum Chat hinzufügen|Añadir al chat',
'Stop annotating':'Stop annotating|停止标注|停止標註|注釈を終了|إيقاف إضافة التعليقات|Завершить аннотирование|Arrêter d’annoter|Annotieren beenden|Dejar de anotar',
'Line':'Line|直线|直線|線|خط|Линия|Ligne|Linie|Línea',
'Arrow':'Arrow|箭头|箭頭|矢印|سهم|Стрелка|Flèche|Pfeil|Flecha',
'Rectangle':'Rectangle|矩形|矩形|四角形|مستطيل|Прямоугольник|Rectangle|Rechteck|Rectángulo',
'Ellipse':'Ellipse|椭圆|橢圓|楕円|شكل بيضاوي|Эллипс|Ellipse|Ellipse|Elipse',
'Step':'Step|步骤编号|步驟編號|ステップ番号|خطوة|Шаг|Étape|Schritt|Paso',
'Dock terminal':'Dock terminal|停靠终端|停駐終端機|ターミナルをドッキング|إرساء الطرفية|Закрепить терминал|Ancrer le terminal|Terminal andocken|Acoplar terminal',
'scope-to':'to|到|到|まで|إلى|до|vers|bis|a',
'No answer: Hermes was reloaded first.':'No answer: Hermes was reloaded first.|没有回答：Hermes 先被重新加载了。|沒有回答：Hermes 先被重新載入了。|回答なし: 先に Hermes が再読み込みされました。|لا توجد إجابة: أُعيد تحميل Hermes أولًا.|Нет ответа: Hermes был перезагружен раньше.|Pas de réponse : Hermes a été rechargé avant.|Keine Antwort: Hermes wurde vorher neu geladen.|Sin respuesta: Hermes se recargó antes.',
'new-session':'@sidebar.nav.new-session|New session|新建会话|新增工作階段|新しいセッション|جلسة جديدة|Новый сеанс|Nouvelle session|Neue Session|Nueva sesión',
'All':'All|全部|全部|すべて|الكل|Все|Tout|Alle|Todo',
'Artifacts':'Artifacts|产物|成品|アーティファクト|المخرجات|Артефакты|Artefacts|Artefakte|Artefactos',
'Sessions':'Sessions|会话|工作階段|セッション|الجلسات|Сеансы|Sessions|Sessions|Sesiones',
'Projects':'Projects|项目|專案|プロジェクト|المشاريع|Проекты|Projets|Projekte|Proyectos',
'Scheduled':'Scheduled|定时任务|排程|スケジュール|المجدولة|Запланированные|Planifiées|Geplant|Programadas',
'Actions':'Actions|操作|動作|アクション|الإجراءات|Действия|Actions|Aktionen|Acciones',
'Artifacts live on Hermes’ Artifacts page.':'Artifacts live on Hermes’ Artifacts page.|产物位于 Hermes 的“产物”页面。|成品位於 Hermes 的「成品」頁面。|アーティファクトは Hermes のアーティファクトページにあります。|توجد المخرجات في صفحة المخرجات في Hermes.|Артефакты находятся на странице «Артефакты» в Hermes.|Les artefacts se trouvent sur la page Artefacts de Hermes.|Artefakte befinden sich auf der Artefakte-Seite von Hermes.|Los artefactos están en la página Artefactos de Hermes.',
'Open Artifacts':'Open Artifacts|打开产物|開啟成品|アーティファクトを開く|فتح المخرجات|Открыть артефакты|Ouvrir les artefacts|Artefakte öffnen|Abrir artefactos',
'Scheduled jobs live on Hermes’ Scheduled jobs page.':'Scheduled jobs live on Hermes’ Scheduled jobs page.|定时任务位于 Hermes 的“定时任务”页面。|排程工作位於 Hermes 的「排程工作」頁面。|スケジュール済みジョブは Hermes のスケジュール済みジョブページにあります。|توجد المهام المجدولة في صفحة المهام المجدولة في Hermes.|Запланированные задачи находятся на странице «Запланированные задачи» в Hermes.|Les tâches planifiées se trouvent sur la page Tâches planifiées de Hermes.|Geplante Jobs befinden sich auf der Seite „Geplante Jobs“ von Hermes.|Las tareas programadas están en la página Tareas programadas de Hermes.',
'Open Scheduled jobs':'Open Scheduled jobs|打开定时任务|開啟排程工作|スケジュール済みジョブを開く|فتح المهام المجدولة|Открыть запланированные задачи|Ouvrir les tâches planifiées|Geplante Jobs öffnen|Abrir tareas programadas',
'Past hour':'Past hour|过去一小时|過去一小時|1 時間以内|الساعة الماضية|За последний час|Dernière heure|Letzte Stunde|Última hora',
'Yesterday':'Yesterday|昨天|昨天|昨日|أمس|Вчера|Hier|Gestern|Ayer',
'Past week':'Past week|过去一周|過去一週|過去 1 週間|الأسبوع الماضي|За последнюю неделю|7 derniers jours|Letzte 7 Tage|Últimos 7 días',
'Past month':'Past month|过去一个月|過去一個月|過去 1 か月|الشهر الماضي|За последний месяц|Mois dernier|Letzter Monat|Último mes',
'Older':'Older|更早|更早|それ以前|أقدم|Ранее|Plus ancien|Älter|Más antiguo',
'Untitled':'Untitled|未命名|未命名|無題|بلا عنوان|Без названия|Sans titre|Unbenannt|Sin título',
'Code session':'Code session|代码会话|程式碼工作階段|コードセッション|جلسة برمجة|Сеанс кода|Session de code|Code-Session|Sesión de código',
'Session':'Session|会话|工作階段|セッション|جلسة|Сеанс|Session|Session|Sesión',
'Project':'Project|项目|專案|プロジェクト|مشروع|Проект|Projet|Projekt|Proyecto',
'session-count-one':'{0} session|{0} 个会话|{0} 個工作階段|{0} 件のセッション|{0} جلسة|{0} сеанс|{0} session|{0} Session|{0} sesión',
'session-count':'{0} sessions|{0} 个会话|{0} 個工作階段|{0} 件のセッション|{0} جلسات|Сеансов: {0}|{0} sessions|{0} Sessions|{0} sesiones',
'Action':'Action|操作|動作|アクション|إجراء|Действие|Action|Aktion|Acción',
'Hermes action':'Hermes action|Hermes 操作|Hermes 動作|Hermes アクション|إجراء Hermes|Действие Hermes|Action Hermes|Hermes-Aktion|Acción de Hermes',
'Hermes command palette':'Hermes command palette|Hermes 命令面板|Hermes 命令面板|Hermes コマンドパレット|لوحة أوامر Hermes|Палитра команд Hermes|Palette de commandes Hermes|Hermes-Befehlspalette|Paleta de comandos de Hermes',
'Setting':'Setting|设置|設定|設定|إعداد|Настройка|Paramètre|Einstellung|Ajuste',
'Recents':'Recents|最近|最近|最近|الأحدث|Недавние|Récents|Zuletzt|Recientes',
'Loading…':'Loading…|加载中…|載入中…|読み込み中…|جارٍ التحميل…|Загрузка…|Chargement…|Wird geladen…|Cargando…',
'Pin':'Pin|置顶|釘選|ピン留め|تثبيت|Закрепить|Épingler|Anheften|Fijar',
'Unpin':'Unpin|取消置顶|取消釘選|ピン留めを解除|إلغاء التثبيت|Открепить|Désépingler|Nicht mehr anheften|Desfijar',
'Back':'Back|返回|返回|戻る|رجوع|Назад|Retour|Zurück|Atrás',
'Forward':'Forward|前进|前進|進む|تقدم|Вперёд|Suivant|Vorwärts|Adelante',
'View source':'View source|查看源代码|檢視原始碼|ソースを表示|عرض المصدر|Показать исходный код|Afficher la source|Quelltext anzeigen|Ver código fuente',
'Preview':'Preview|预览|預覽|プレビュー|معاينة|Предпросмотр|Aperçu|Vorschau|Vista previa',
'Expand Changes':'Expand Changes|展开更改|展開變更|変更を展開|توسيع التغييرات|Развернуть изменения|Développer les modifications|Änderungen erweitern|Expandir cambios',
'Restore Changes':'Restore Changes|还原更改|還原變更|変更を元のサイズに戻す|استعادة حجم التغييرات|Свернуть изменения|Réduire les modifications|Änderungen verkleinern|Contraer cambios',
'Expand browser':'Expand browser|展开浏览器|展開瀏覽器|ブラウザーを展開|توسيع المتصفح|Развернуть браузер|Développer le navigateur|Browser erweitern|Expandir navegador',
'Expand terminal':'Expand terminal|展开终端|展開終端機|ターミナルを展開|توسيع الطرفية|Развернуть терминал|Développer le terminal|Terminal erweitern|Expandir terminal',
'Show session':'Show session|显示会话|顯示工作階段|セッションを表示|إظهار الجلسة|Показать сеанс|Afficher la session|Session anzeigen|Mostrar sesión',
'Float the terminal':'Float the terminal|浮动显示终端|浮動顯示終端機|ターミナルをフローティング表示|تعويم الطرفية|Сделать терминал плавающим|Rendre le terminal flottant|Terminal schwebend anzeigen|Hacer flotante el terminal',
'Session details':'Session details|会话详情|工作階段詳細資料|セッションの詳細|تفاصيل الجلسة|Сведения о сеансе|Détails de la session|Session-Details|Detalles de la sesión',
'add-favorite':'@shell.modelMenu.addFavorite|Add to favorites|添加到收藏|加入我的最愛|お気に入りに追加|إضافة إلى المفضلة|Добавить в избранное|Ajouter aux favoris|Zu Favoriten hinzufügen|Añadir a favoritos',
'remove-favorite':'@shell.modelMenu.removeFavorite|Remove from favorites|从收藏中移除|從我的最愛移除|お気に入りから削除|إزالة من المفضلة|Убрать из избранного|Retirer des favoris|Aus Favoriten entfernen|Quitar de favoritos',
'Change type':'Change type|切换类型|切換類型|種類を切り替え|تغيير النوع|Сменить тип|Changer de type|Typ wechseln|Cambiar tipo',
'no-results':'No results in {0}|在“{0}”中没有结果|在「{0}」中沒有結果|{0} に結果はありません|لا نتائج في {0}|Нет результатов в разделе «{0}»|Aucun résultat dans {0}|Keine Ergebnisse in {0}|No hay resultados en {0}',
'Search all':'Search all|全部搜索|搜尋全部|すべて検索|البحث في الكل|Искать везде|Tout rechercher|Alles durchsuchen|Buscar en todo',
'context-free':'Free space|可用空间|可用空間|空き容量|المساحة الحرة|Свободно|Espace libre|Freier Platz|Espacio libre',
'context-loading':'@shell.statusbar.contextUsagePanel.loading|Loading breakdown…',
'context-empty':'@shell.statusbar.contextUsagePanel.empty|No context data yet',
'context-conversation':'@shell.statusbar.contextUsagePanel.categories.conversation|Conversation',
'context-mcp':'@shell.statusbar.contextUsagePanel.categories.mcp|MCP',
'context-memory':'@shell.statusbar.contextUsagePanel.categories.memory|Memory',
'context-rules':'@shell.statusbar.contextUsagePanel.categories.rules|Rules',
'context-skills':'@shell.statusbar.contextUsagePanel.categories.skills|Skills',
'context-subagent_definitions':'@shell.statusbar.contextUsagePanel.categories.subagent_definitions|Subagent definitions',
'context-system_prompt':'@shell.statusbar.contextUsagePanel.categories.system_prompt|System prompt',
'context-tool_definitions':'@shell.statusbar.contextUsagePanel.categories.tool_definitions|Tool definitions'
}
}
function skinText(key,...args){
const entry=skinTextTable()[key]
if(entry===undefined)return key
const parts=entry.split('|')
const hermesKey=parts[0].startsWith('@')?parts.shift().slice(1):null
const locale=skinLocale()
let text=parts[['en','zh','zh-hant','ja','ar','ru','fr','de','es'].indexOf(locale)]||parts[0]
const rawLang=(globalThis.document?.documentElement?.lang||'').trim().toLowerCase()
const nonEnglish=locale!=='en'||(rawLang!==''&&rawLang!=='en'&&!rawLang.startsWith('en-'))
const translate=hermesKey&&nonEnglish?hermesTranslator():null
const hermesText=translate?translatedHermesLabel(translate,hermesKey):null
if(hermesText&&hermesText!==parts[0])text=hermesText
return text.replace(/\{(\d+)\}/g,(placeholder,index)=>args[index]??placeholder)
}
function skinTextCss(){
const keys=['nav-new','nav-scheduled','today','files','not-applied','approval-question','approval-deny','approval-allow-once','browser-type-url','browser-title','browser-hint','new-tab','composer-commands','composer-task']
return ':root {\n'+keys.map(key=>'  --cs-text-'+key+': '+quotedCssString(skinText(key))+';').join('\n')+'\n}'
}
function quotedCssString(text){
const lineBreakEscapes={'\n':'\\A ','\r':'\\D ','\f':'\\C '}
return '"'+text.replace(/[\\"]/g,'\\$&').replace(/[\n\r\f]/g,lineBreak=>lineBreakEscapes[lineBreak])+'"'
}
function onSkinLanguageChange(win,listener){
const onChange=event=>{if(event?.detail?.key==='skin-language')listener()}
win.addEventListener(skinSettingsChangedEvent(),onChange)
return()=>win.removeEventListener(skinSettingsChangedEvent(),onChange)
}
function installSkinText({i18n=null,document:doc=globalThis.document,window:win=globalThis.window}={}){
const style=doc.getElementById('claude-chat-look-text')??doc.head.appendChild(Object.assign(doc.createElement('style'),{id:'claude-chat-look-text'}))
let locale=null,lastDir=doc.documentElement.dir||''
const refresh=()=>{
const currentDir=doc.documentElement.dir||''
const dirChanged=currentDir!==lastDir
lastDir=currentDir
if(dirChanged&&typeof win.dispatchEvent==='function'&&typeof win.Event==='function'){
win.dispatchEvent(new win.Event('resize'))
}
const current=skinLocale()+'|'+(doc.documentElement.lang||'')
if(current===locale)return
const switched=locale!==null
locale=current
style.textContent=skinTextCss()
if(switched)announceSkinSettingsChange('skin-language')
}
refresh()
const observer=new win.MutationObserver(refresh)
observer.observe(doc.documentElement,{attributes:true,attributeFilter:['lang','dir']})
let frame=0
const stopHermesEvent=typeof i18n?.onLocaleChange==='function'
?i18n.onLocaleChange(()=>{win.cancelAnimationFrame(frame);frame=win.requestAnimationFrame(refresh)})
:null
return()=>{
observer.disconnect()
win.cancelAnimationFrame(frame)
if(typeof stopHermesEvent==='function')stopHermesEvent()
style.remove()
}
}
function hermesLabelAlternatives(){
const frameTime=globalThis.document?.timeline?.currentTime??null
const lang=globalThis.document?.documentElement?.lang||''
const cached=hermesLabelAlternatives.cache
if(cached&&frameTime!==null&&cached.checkedAt===frameTime&&cached.lang===lang)return cached
const translate=hermesTranslator()
let signature='untranslated'
if(translate)signature=[lang,translatedHermesLabel(translate,'common.close'),translatedHermesLabel(translate,'composer.voiceDictation')].join('|')
if(cached&&cached.signature===signature){cached.checkedAt=frameTime;cached.lang=lang;return cached}
const alternatives=new Map()
const englishByLabel=new Map()
const sharedLabels=new Set()
for(const entry of hermesLabelTable()){
const labels=[]
if(translate){
const found=(entry.keys||[]).map(key=>translatedHermesLabel(translate,key))
if(entry.translated){
try{found.push(entry.translated(translate))}catch{}
}
for(const label of found){
if(typeof label==='string'&&label&&label!==entry.english&&!labels.includes(label))labels.push(label)
}
}else if(entry.withoutTranslator){
labels.push(...entry.withoutTranslator)
}
for(const label of labels){
if(englishByLabel.has(label)&&englishByLabel.get(label)!==entry.english)sharedLabels.add(label)
englishByLabel.set(label,entry.english)
}
if(labels.length)alternatives.set(entry.english,labels)
}
for(const label of sharedLabels)englishByLabel.delete(label)
hermesLabelAlternatives.cache={signature,lang,checkedAt:frameTime,alternatives,englishByLabel,selectors:new Map()}
return hermesLabelAlternatives.cache
}
function localizedLabels(selector){
const state=hermesLabelAlternatives()
if(!state.alternatives.size)return selector
const known=state.selectors.get(selector)
if(known!==undefined)return known
const exactLabel=/\[aria-label=(['"])((?:\\.|(?!\1).)*?)\1\]/g
const localized=selector.replace(exactLabel,(match,quote,label)=>{
const extraLabels=state.alternatives.get(label)
if(!extraLabels)return match
const options=[match]
for(const extraLabel of extraLabels)options.push('[aria-label='+quotedCssString(extraLabel)+']')
return ':is('+options.join(', ')+')'
})
state.selectors.set(selector,localized)
return localized
}
function englishHermesLabel(label){
if(typeof label!=='string')return label
return hermesLabelAlternatives().englishByLabel.get(label)||label
}
function hermesTexts(english,key,...args){
const translate=hermesTranslator()
const translated=translate?translatedHermesLabel(translate,key,...args):null
return translated&&translated!==english?[english,translated]:[english]
}
function hermesLabelArgument(label,englishTemplate,key){
for(const template of hermesTexts(englishTemplate,key,'\u0000')){
const[before,after='']=template.split('\u0000')
if(label.length>before.length+after.length&&label.startsWith(before)&&label.endsWith(after))return label.slice(before.length,label.length-after.length)
}
return null
}
function readStoredSetting(key){
if(!pluginStorage)return readSkinStoredText(window,`${ID}.${key}`)
try{
const value=pluginStorage.get(key,null)
return typeof value==='string'?value:null
}catch{return null}
}
function writeSetting(key,value){
if(!pluginStorage)return writeSkinStoredText(window,`${ID}.${key}`,value)
try{pluginStorage.set(key,value)}catch{ /* not kept; the root still shows it */}
}
function readSetting(key,values,fallback){
const value=readStoredSetting(key)
return values.includes(value)?value:fallback
}
function hermesState(name,fallback){
try{return String(host.state[name].get()||fallback)}catch{return fallback}
}
const activeProfile=()=>hermesState('profile','default')
const activeRuntimeSession=()=>hermesState('activeSessionId','')
const HERMES_PAGES=new Set(['agents','artifacts','capabilities','command-center','cron','kanban','messaging','new','profiles','session-import','settings','starmap','webhooks'])
function routeSessionId(hash=window.location.hash){
const segment=/^#\/([^/?#]+)/.exec(String(hash??''))?.[1]
if(!segment)return ''
let id
try{id=decodeURIComponent(segment)}catch{return ''}
return HERMES_PAGES.has(id)?'':id
}
const TURN='[data-slot="aui_turn-pair"]'
const turnPrompt=turn=>turn.querySelector(':scope > [data-role="user"]')
const promptMessageId=turn=>turnPrompt(turn)?.getAttribute('data-message-id')||''
function storedPromptId(turn){
const id=promptMessageId(turn)
return /^user-(?:inflight|queued|pending)(?:-|$)/i.test(id)?'':id
}
function setMark(element,name,value){
if(value===null||value===false){if(element.hasAttribute(name))element.removeAttribute(name)}
else if(element.getAttribute(name)!==String(value))element.setAttribute(name,String(value))
}
const PROMPT_KEY_PREFIX=`${ID}:turn:`
const PROMPT_OPEN_SUFFIX=':long-user-expanded'
const PROMPTS_REMEMBERED=250
const PROMPT_FOLD_HEIGHT=4*20+1
function promptFoldHeight(){
const scale=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chat-text-scale'))
if(!(scale>0))return PROMPT_FOLD_HEIGHT
return 4*20*Math.min(Math.max(scale,0.5),3)+1
}
function promptOpenKey(turn){
const prompt=storedPromptId(turn),session=routeSessionId()||activeRuntimeSession()
if(!prompt||!session)return null
return PROMPT_KEY_PREFIX+[activeProfile(),session,prompt].map(encodeURIComponent).join(':')+PROMPT_OPEN_SUFFIX
}
function promptWasOpen(turn){
const key=promptOpenKey(turn)
try{return Boolean(key)&&JSON.parse(localStore.get(key))?.expanded===true}catch{return false}
}
function rememberPromptOpen(turn,open){
const key=promptOpenKey(turn)
if(!key)return
if(!open){localStore.remove(key);return}
localStore.set(key,JSON.stringify({expanded:true,touchedAt:Date.now()}))
const kept=localStore.keys().filter(name=>name.startsWith(PROMPT_KEY_PREFIX)&&name.endsWith(PROMPT_OPEN_SUFFIX))
if(kept.length<=PROMPTS_REMEMBERED)return
const touched=name=>{try{return Number(JSON.parse(localStore.get(name)).touchedAt)||0}catch{return 0}}
kept.sort((a,b)=>touched(b)-touched(a)).slice(PROMPTS_REMEMBERED).forEach(name=>localStore.remove(name))
}
function unfoldPrompt(prompt){
setMark(prompt,'data-claude-long-user',null)
setMark(prompt,'data-claude-user-expanded',null)
for(const toggle of prompt.querySelectorAll('[data-claude-user-expand]'))toggle.remove()
}
function showPromptOpen(prompt,toggle,open){
const words=open?'Show less':'Show more',label=toggle.querySelector('[data-claude-user-expand-label]')
setMark(prompt,'data-claude-user-expanded',open&&'true')
setMark(toggle,'aria-expanded',String(open))
if(label.textContent!==words)label.textContent=words
if(toggle.title!==words)toggle.title=words
}
function promptToggle(turn,prompt){
const toggle=document.createElement('button'),label=document.createElement('span'),chevron=document.createElement('span')
toggle.type='button'
toggle.setAttribute('data-claude-user-expand','true')
label.setAttribute('data-claude-user-expand-label','true')
chevron.setAttribute('data-claude-user-chevron','true')
chevron.setAttribute('aria-hidden','true')
toggle.append(label,chevron)
toggle.addEventListener('pointerdown',event=>event.stopPropagation())
toggle.addEventListener('click',event=>{
event.preventDefault();event.stopPropagation()
const open=prompt.getAttribute('data-claude-user-expanded')!=='true'
showPromptOpen(prompt,toggle,open)
rememberPromptOpen(turn,open)
})
return toggle
}
function foldLongPrompt(turn,foldHeight=promptFoldHeight()){
const prompt=turnPrompt(turn)
if(!prompt)return
const clamp=prompt.querySelector('.sticky-human-clamp'),holder=clamp?.closest('.composer-human-message')?.parentElement
if(!holder){unfoldPrompt(prompt);return}
const declared=Number.parseFloat(clamp.style.getPropertyValue('--human-msg-full'))
const height=declared>0?declared:clamp.firstElementChild?.scrollHeight||0
if(height<=foldHeight){unfoldPrompt(prompt);return}
setMark(prompt,'data-claude-long-user','true')
let toggle=holder.querySelector(':scope > [data-claude-user-expand]'),open=prompt.getAttribute('data-claude-user-expanded')==='true'
if(!toggle){
toggle=holder.appendChild(promptToggle(turn,prompt))
open||=promptWasOpen(turn)
}
showPromptOpen(prompt,toggle,open)
}
const IMAGE_NOTE=/\[Image attached at:[^\]\r\n]*\]/gi
const SHOWN_IMAGE='img[slot="aui_directive-image"], img[slot="aui_embedded-image"], [data-slot="aui_embedded-images"] img'
function imageNoteSpans(text){
const spans=[]
for(const note of text.matchAll(IMAGE_NOTE)){
let start=note.index,end=start+note[0].length
const lineStart=text.lastIndexOf('\n',start-1)+1,lineEnd=text.indexOf('\n',end)<0?text.length:text.indexOf('\n',end)
if(!text.slice(lineStart,start).trim()&&!text.slice(end,lineEnd).trim()){
start=lineStart>0?lineStart-1:lineStart
end=lineEnd
}
spans.push([start,end])
}
return spans
}
function hideImageNotes(turn){
const prompt=turnPrompt(turn),body=prompt?.querySelector('[data-slot="aui_user-message-text"]'),below=prompt?.nextElementSibling
if(!body||!below||below.matches('[data-role="assistant"], [data-role="user"]')||!below.querySelector(SHOWN_IMAGE))return
const texts=[],walk=document.createTreeWalker(body,NodeFilter.SHOW_TEXT)
while(walk.nextNode())if(!walk.currentNode.parentElement.closest('code, pre, [data-claude-image-marker]'))texts.push(walk.currentNode)
for(const node of texts){
for(const[start,end]of imageNoteSpans(node.nodeValue||'').reverse()){
if(end<node.length)node.splitText(end)
const note=node.splitText(start),wrap=document.createElement('span')
wrap.setAttribute('data-claude-image-marker','true')
note.before(wrap)
wrap.append(note)
}
}
}
function showImageNotes(){
for(const wrap of document.querySelectorAll('[data-claude-image-marker]')){
const before=wrap.previousSibling,after=wrap.nextSibling,text=wrap.textContent
if(before?.nodeType!==Node.TEXT_NODE){wrap.replaceWith(text);continue}
before.appendData(text)
if(after?.nodeType===Node.TEXT_NODE){before.appendData(after.data);after.remove()}
wrap.remove()
}
}
const COMPOSER='[data-slot="composer-dock"], [data-slot="composer-root"]'
const COMPOSER_MARKS=['data-claude-context-menu','data-claude-status-card','data-claude-edit-banner','data-claude-task-section','data-claude-has-task-section']
const classText=element=>typeof element.className==='string'?element.className:''
function composerStatusStack(composer){
const slotted=[...composer.querySelectorAll('[data-slot="composer-status-stack"]')].find(stack=>stack.closest(COMPOSER)===composer)
if(slotted)return slotted
const column=composer.matches('[data-slot="composer-root"]')
?composer.querySelector(':scope > div.absolute.inset-x-0.bottom-full')
:[...composer.children].find(child=>classText(child).includes('max-h-')&&classText(child).includes('overflow-y-auto'))
return column||[...composer.querySelectorAll('div')].find(element=>classText(element).includes('absolute')&&classText(element).includes('bottom-full')
&&!element.closest('[data-slot="composer-completion-drawer"]')&&element.getBoundingClientRect().width>300)
}
function markComposerParts(){
const surface=document.querySelector('[data-slot="composer-surface"]')
if(!surface||!(document.querySelector('[data-slot="composer-dock"]')||surface.closest('[data-slot="composer-root"]')))return
for(const composer of document.querySelectorAll(COMPOSER)){
const stack=composerStatusStack(composer)
if(!stack)continue
const card=stack.querySelector('[data-slot="status-stack-content"]')||stack.firstElementChild
if(card)setMark(card,'data-claude-status-card','true')
const sections=card?[...card.querySelectorAll(':scope > div')]:[]
const tasks=sections.find(section=>section.querySelector('.codicon-checklist'))
for(const section of sections)setMark(section,'data-claude-task-section',section===tasks&&'true')
setMark(stack,'data-claude-has-task-section',Boolean(tasks)&&'true')
}
for(const composerSurface of document.querySelectorAll('[data-slot="composer-surface"]')){
const banner=[...composerSurface.querySelectorAll('[data-slot="composer-fade"] > div')].find(element=>element.matches('.flex.items-center.justify-between.gap-2.rounded-lg.border')
&&element.querySelectorAll(':scope > div:last-child > button').length===2)
if(banner)setMark(banner,'data-claude-edit-banner','true')
}
const plusButtonIds=[...document.querySelectorAll('[data-slot="composer-surface"] button:has(> .codicon-add)')].map(button=>button.id).filter(Boolean)
const plusMenu=[...document.querySelectorAll('[data-slot="dropdown-menu-content"][role="menu"]')].find(menu=>{
if(plusButtonIds.includes(menu.getAttribute('aria-labelledby')))return true
const words=menu.textContent||''
const shows=(english,key)=>hermesTexts(english,key).some(text=>words.includes(text))
return shows('Prompt snippets','composer.promptSnippets')&&shows('Files','composer.files')
})
if(plusMenu)setMark(plusMenu,'data-claude-context-menu','true')
}
function unmarkComposerParts(){
for(const element of document.querySelectorAll(COMPOSER_MARKS.map(name=>`[${name}]`).join(', ')))for(const name of COMPOSER_MARKS)element.removeAttribute(name)
}
const PINNED_PROMPTS_KEY='pinned-user-messages'
const CLEAN_TRANSCRIPT_KEY='clean-transcript'
const CLEAN_TRANSCRIPT_CHANGED=`${ID}:clean-transcript`
const TRANSCRIPT_STYLE_KEY='transcript-style'
const readComposerWidthMode=()=>readSetting(COMPOSER_WIDTH_STORAGE_KEY,Object.keys(COMPOSER_WIDTH_MODES),'claude')
const readPinnedUserMessagesMode=()=>readSetting(PINNED_PROMPTS_KEY,['hermes','off'],'hermes')
const readCleanTranscriptMode=()=>readSetting(CLEAN_TRANSCRIPT_KEY,['off','on'],'off')
const readTranscriptStyleMode=()=>readSetting(TRANSCRIPT_STYLE_KEY,['default','terminal'],'default')
function showSettingsOnRoot(){
const root=document.documentElement
root.setAttribute('data-claude-composer-width',readComposerWidthMode())
root.setAttribute('data-claude-pinned-user-messages',readPinnedUserMessagesMode())
root.setAttribute('data-claude-clean-transcript',readCleanTranscriptMode())
root.setAttribute('data-claude-transcript-style',readTranscriptStyleMode())
}
function setComposerWidthMode(mode){
const widthMode=typeof mode==='string'&&Object.hasOwn(COMPOSER_WIDTH_MODES,mode)?mode:'claude'
writeSetting(COMPOSER_WIDTH_STORAGE_KEY,widthMode)
document.documentElement.setAttribute('data-claude-composer-width',widthMode)
window.requestAnimationFrame(markComposerParts)
announceSkinSettingsChange(COMPOSER_WIDTH_STORAGE_KEY)
}
function setPinnedUserMessagesMode(mode){
const pinnedMode=mode==='off'?'off':'hermes'
writeSetting(PINNED_PROMPTS_KEY,pinnedMode)
document.documentElement.setAttribute('data-claude-pinned-user-messages',pinnedMode)
announceSkinSettingsChange(PINNED_PROMPTS_KEY)
}
function setCleanTranscriptMode(mode){
const cleanMode=mode==='on'?'on':'off'
writeSetting(CLEAN_TRANSCRIPT_KEY,cleanMode)
document.documentElement.setAttribute('data-claude-clean-transcript',cleanMode)
window.dispatchEvent(new window.Event(CLEAN_TRANSCRIPT_CHANGED))
announceSkinSettingsChange(CLEAN_TRANSCRIPT_KEY)
}
function setTranscriptStyleMode(mode){
const styleMode=mode==='terminal'?'terminal':'default'
writeSetting(TRANSCRIPT_STYLE_KEY,styleMode)
document.documentElement.setAttribute('data-claude-transcript-style',styleMode)
announceSkinSettingsChange(TRANSCRIPT_STYLE_KEY)
}
function greetingSeason(date=new Date()){
const month=date.getMonth()+1,day=date.getDate()
if(month===10&&day>=24)return 'halloween'
if(month===12&&day>=17&&day<=26)return 'christmas'
if((month===12&&day>=30)||(month===1&&day===1))return 'newyear'
return month<=2||month===12?'winter':month<=5?'spring':month<=8?'summer':'autumn'
}
const GREETING_NAME_STORAGE_KEY='greeting-name'
const CLAUDE_GREETINGS={plain:5,morning:2,afternoon:2,evening:2,night:2,spring:2,summer:2,autumn:2,winter:2,halloween:2,christmas:2,newyear:2}
function readGreetingName(){
const name=readStoredSetting(GREETING_NAME_STORAGE_KEY)
return typeof name==='string'?name.trim().slice(0,40):''
}
function claudeLandingGreeting(date=new Date(),name=readGreetingName(),roll=Math.random()){
const hour=date.getHours(),season=greetingSeason(date)
const time=hour>=5&&hour<12?'morning':hour<18&&hour>=12?'afternoon':hour>=18&&hour<23?'evening':'night'
const holiday=['halloween','christmas','newyear'].includes(season)
const pool=holiday
?(roll<0.45?season:roll<0.7?time:'plain')
:(roll<0.5?'plain':roll<0.8?time:season)
const line=Math.floor((roll*997)%1*CLAUDE_GREETINGS[pool])
return skinText(`greet-${pool}-${line}`,name?skinText('name-separator')+name:'')
}
function setGreetingName(name){
writeSetting(GREETING_NAME_STORAGE_KEY,String(name||'').trim().slice(0,40))
for(const title of document.querySelectorAll('[data-claude-landing] h1'))title.textContent=claudeLandingGreeting()
announceSkinSettingsChange(GREETING_NAME_STORAGE_KEY)
}
let closeGreetingNameDialog=null
function openGreetingNameDialog(doc=document){
closeGreetingNameDialog?.()
doc.querySelector('[data-claude-name-dialog]')?.remove()
const root=doc.createElement('div')
root.dataset.claudeNameDialog=''
root.setAttribute('role','dialog')
root.setAttribute('aria-label',skinText('your-name'))
root.setAttribute('aria-modal','true')
const focusBeforeOpen=doc.activeElement
const card=doc.createElement('form')
const title=doc.createElement('h2')
title.textContent=skinText('your-name')
const hint=doc.createElement('p')
hint.textContent=skinText('your-name-hint')
const input=doc.createElement('input')
input.type='text'
input.maxLength=40
input.placeholder=skinText('name')
input.value=readGreetingName()
const actions=doc.createElement('div')
const clear=doc.createElement('button')
clear.type='button'
clear.textContent=skinText('clear')
const save=doc.createElement('button')
save.type='submit'
save.textContent=skinText('save')
save.dataset.primary=''
actions.append(clear,save)
card.append(title,hint,input,actions)
root.append(card)
const close=()=>{
root.remove()
doc.removeEventListener('keydown',onKey,true)
if(closeGreetingNameDialog===close)closeGreetingNameDialog=null
if(focusBeforeOpen?.isConnected)focusBeforeOpen.focus({preventScroll:true})
}
const focusableControls=[input,clear,save]
const onKey=event=>{
if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();return}
if(event.key!=='Tab')return
const position=focusableControls.indexOf(doc.activeElement)
const step=event.shiftKey?-1:1
const next=position<0?(event.shiftKey?focusableControls.length-1:0):(position+step+focusableControls.length)%focusableControls.length
event.preventDefault()
focusableControls[next].focus()
}
card.addEventListener('submit',event=>{event.preventDefault();setGreetingName(input.value);close()})
clear.addEventListener('click',()=>{setGreetingName('');close()})
root.addEventListener('pointerdown',event=>{if(event.target===root)close()})
doc.addEventListener('keydown',onKey,true)
doc.body.append(root)
closeGreetingNameDialog=close
input.focus()
input.select()
return close
}
function readAsciiBackdropMode(){
return readSetting(ASCII_BACKDROP_STORAGE_KEY,['on','off'],'on')
}
function syncAsciiBackdropRoot(){
const mode=readAsciiBackdropMode()
const root=document.documentElement
if(root.getAttribute('data-claude-ascii-glyphs')!==mode)root.setAttribute('data-claude-ascii-glyphs',mode)
}
function setAsciiBackdropMode(mode){
const backdropMode=mode==='off'?'off':'on'
writeSetting(ASCII_BACKDROP_STORAGE_KEY,backdropMode)
document.documentElement.setAttribute('data-claude-ascii-glyphs',backdropMode)
announceSkinSettingsChange(ASCII_BACKDROP_STORAGE_KEY)
}
const ASSISTANT_BUBBLE='[data-role="assistant"][data-slot="aui_assistant-message-root"]'
const TURN_IS_LIVE=['[data-role="assistant"][data-streaming="true"]','[role="status"]','[data-slot="tool-approval-inline"]','[data-slot="clarify-inline"]',
'[data-slot="mcp-setup-inline"]','[data-slot="connector-card"]','[data-slot="connector-row-card"]','[data-slot="mcp-launch-target"]','[data-connector-offer]'].join(', ')
const ASKS_THE_USER=['[data-slot="clarify-inline"]','[data-slot="mcp-setup-inline"]','[data-slot="connector-card"]','[data-slot="connector-row-card"]','[data-slot="mcp-launch-target"]','[data-connector-offer]']
const KEEP_BUBBLE=['[data-slot="aui_generated-image"]','[data-slot="aui_artifact-card"]',...ASKS_THE_USER,'[data-slot="tool-approval-inline"]','[data-slot="tool-approval-card"]','[role="alert"]'].join(', ')
const KEEP_PART=['[data-slot="aui_generated-image"]','[data-slot="aui_artifact-card"]','[data-slot="aui_markdown-alert"]','[data-slot="aui_zoomable-image"]','[role="alert"]','img','audio','video'].join(', ')
const BUBBLE_HAS_SOMETHING=['[data-slot="tool-block"]','[data-slot="aui_thinking-disclosure"]','[data-slot="aui_generated-image"]','[data-slot="aui_artifact-card"]',
'[data-slot="aui_changed-files"]',...ASKS_THE_USER,'[role="alert"]'].join(', ')
function turnAwaitingApproval(doc=document){
return doc.querySelector('[data-slot="tool-approval-stack"]')?[...doc.querySelectorAll(TURN)].at(-1)??null:null
}
function unsettleCleanTurns(scope=document){
const turns=scope.matches?.(TURN)?[scope]:[...scope.querySelectorAll(TURN)]
for(const turn of turns){
turn.removeAttribute('data-claude-clean-settled')
for(const part of turn.querySelectorAll('[data-claude-clean-interim], [data-claude-clean-interim-part]')){
part.removeAttribute('data-claude-clean-interim')
part.removeAttribute('data-claude-clean-interim-part')
}
}
}
function settleCleanTurn(turn,awaitingApproval){
if(document.documentElement.getAttribute('data-claude-clean-transcript')!=='on'){
if(turn.hasAttribute('data-claude-clean-settled'))unsettleCleanTurns(turn)
return
}
const wanted=cleanTurnMarks(turn,awaitingApproval)
setMark(turn,'data-claude-clean-settled',Boolean(wanted)&&'true')
const interim=wanted?.interim??new Set(),interimParts=wanted?.interimParts??new Set()
for(const part of turn.querySelectorAll('[data-claude-clean-interim], [data-claude-clean-interim-part]')){
if(!interim.has(part))part.removeAttribute('data-claude-clean-interim')
if(!interimParts.has(part))part.removeAttribute('data-claude-clean-interim-part')
}
for(const bubble of interim)setMark(bubble,'data-claude-clean-interim','true')
for(const part of interimParts)setMark(part,'data-claude-clean-interim-part','true')
}
function cleanTurnMarks(turn,awaitingApproval){
if(turn===awaitingApproval||turn.querySelector(TURN_IS_LIVE))return null
const bubbles=[...turn.querySelectorAll(ASSISTANT_BUBBLE)].filter(bubble=>bubble.closest(TURN)===turn)
const last=bubbles.findLastIndex(bubble=>bubble.querySelector('[data-slot="aui_msg-actions"]'))
if(last<0)return null
const said=bubble=>Boolean(bubble.textContent.trim())||Boolean(bubble.querySelector(BUBBLE_HAS_SOMETHING))
if(bubbles.slice(last+1).some(said))return null
const interim=new Set(),interimParts=new Set()
for(const bubble of bubbles.slice(0,last))if(!bubble.querySelector(KEEP_BUBBLE))interim.add(bubble)
const content=bubbles[last].querySelector(':scope > [data-slot="aui_assistant-message-content"]')
const parts=content?[...content.children].filter(child=>child.matches('.aui-md')):[]
for(const part of parts.slice(0,-1)){
if(part.querySelector(KEEP_PART))continue
interimParts.add(part)
if(part.previousElementSibling?.matches('[data-slot="timeline-timestamp"]'))interimParts.add(part.previousElementSibling)
}
return{interim,interimParts}
}
const inSidebar=node=>Boolean(node.closest?.('[data-slot="sidebar"]'))
function turnsWithin(node){
if(!(node instanceof Element)||inSidebar(node))return[]
return node.matches(TURN)?[node]:[...node.querySelectorAll(TURN)]
}
function holdsTurns(node){
if(!(node instanceof Element)||inSidebar(node))return false
if(node.matches(`[data-session-anchor], ${TURN}, [data-slot="aui_thread-content"]`))return true
return Boolean(node.closest('[data-session-anchor], [data-slot="aui_thread-content"]')&&node.firstElementChild&&node.querySelector(TURN))
}
function holdsAnswerText(node){
const text='.aui-md, [data-slot="aui_assistant-message-content"]'
return node instanceof Element&&(node.matches(text)||Boolean(node.firstElementChild&&node.querySelector(text)))
}
const RAIL='[data-slot="thread-timeline"]'
const RAIL_TICKS='[data-slot="thread-timeline-ticks"]'
const RAIL_EARLIER_ROW='__earlier-history__'
const BACKGROUND_NOTE=/^\[IMPORTANT: Background process [\s\S]*\]$/
const PREVIEW_CHARS=600
function tickLabelFor(text){
const line=String(text??'').replace(/\s+/g,' ').trim()
return line.length<=120?line:`${line.slice(0,119).trimEnd()}…`
}
function previewOfAnswer(source){
const out=document.createDocumentFragment(),kept=new Set(['P','STRONG','B','EM','I','CODE','BR'])
let budget=PREVIEW_CHARS,nodes=0
const visit=(node,into)=>{
if(budget<=0||++nodes>160)return
if(node.nodeType===Node.TEXT_NODE){
const piece=(node.nodeValue||'').slice(0,budget)
budget-=piece.length
into.append(piece)
}else if(node instanceof Element&&!node.matches('script, style, button, svg, img, video, audio, iframe, [aria-hidden="true"]')){
const box=kept.has(node.tagName)?into.appendChild(document.createElement(node.tagName.toLowerCase())):into
node.childNodes.forEach(child=>visit(child,box))
}
}
source.childNodes.forEach(child=>visit(child,out))
if(budget<=0)out.append('…')
return out
}
function previewOfStoredText(text){
const out=document.createDocumentFragment()
for(const paragraph of text.slice(0,PREVIEW_CHARS).split(/\n\s*\n/).slice(0,5)){
const p=out.appendChild(document.createElement('p'))
for(const piece of paragraph.split(/(\*\*[^*]+\*\*)/)){
const bold=/^\*\*[^*]+\*\*$/.test(piece)
p.appendChild(document.createElement(bold?'strong':'span')).textContent=bold?piece.slice(2,-2):piece
}
}
return out
}
function storedTurns(messages){
const turns=[]
for(const message of Array.isArray(messages)?messages:[]){
if(typeof message?.text!=='string'||(message.display_kind&&message.display_kind!=='skill_invocation'))continue
const text=message.text.trim()
if(message.role==='user'&&text&&!BACKGROUND_NOTE.test(text))turns.push({question:text,answer:''})
else if(message.role==='assistant'&&text&&turns.length)turns[turns.length-1].answer=text.slice(0,PREVIEW_CHARS)
}
return turns
}
function installHistoryPreviews(){
const rails=new Map()
let cards=0
function attach(rail){
const surface=rail.closest('[data-session-anchor]'),strip=rail.querySelector(RAIL_TICKS)
if(rails.has(rail)||!surface||!strip)return
const card=document.createElement('div'),question=document.createElement('div'),answer=document.createElement('div')
card.id=`claude-history-preview-${++cards}`
card.hidden=true
card.setAttribute('role','tooltip')
card.setAttribute('data-claude-history-preview','')
card.setAttribute('data-suppress-pane-reveal','')
question.setAttribute('data-claude-history-question','')
answer.setAttribute('data-claude-history-answer','')
card.append(question,answer)
surface.appendChild(card)
rail.setAttribute('data-claude-history-rail','')
let ticks=[],labels='',current=null,closing=0,generation=0,stored=null,promptsOnScreen=null
let wave={frame:0,y:0,track:null},arrowing=false
const measureTrack=()=>{
if(wave.track||!ticks.length)return wave.track
const first=ticks[0].getBoundingClientRect()
if(first.height)wave.track={top:first.top,height:first.height,pitch:ticks.length>1?ticks[1].getBoundingClientRect().top-first.top:first.height}
return wave.track
}
const swell=y=>{
wave.y=y
if(wave.frame)return
wave.frame=window.requestAnimationFrame(()=>{
wave.frame=0
const track=current&&measureTrack()
if(!track)return
const reach=3.2*Math.max(track.height,track.pitch)
ticks.forEach((tick,index)=>{
const near=Math.min(1,Math.abs(track.top+track.height / 2+index*track.pitch-wave.y)/ reach)
tick.style.setProperty('--cs-history-tick-width',`${6+10*(1+Math.cos(Math.PI*near))}px`)
})
})
}
const stopClosing=()=>window.clearTimeout(closing)
const close=(settle=true)=>{
generation++
stopClosing()
if(settle)promptsOnScreen=null
window.cancelAnimationFrame(wave.frame)
wave={frame:0,y:0,track:null}
if(current){
const others=(current.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==card.id)
if(others.length)current.setAttribute('aria-describedby',others.join(' '))
else current.removeAttribute('aria-describedby')
}
current=null
card.hidden=true
question.textContent=''
answer.replaceChildren()
rail.removeAttribute('data-claude-history-open')
for(const tick of ticks){
if(settle)tick.style.removeProperty('--cs-history-tick-width')
tick.removeAttribute('data-claude-history-hover')
}
}
const reread=()=>{
const found=[...strip.querySelectorAll('.thread-timeline-tick')].filter(tick=>tick.closest(RAIL_TICKS)===strip)
const foundLabels=JSON.stringify(found.map(tick=>tick.getAttribute('aria-label')))
if(foundLabels!==labels||found.length!==ticks.length||found.some((tick,index)=>tick!==ticks[index]))close()
labels=foundLabels
ticks=found
measureTrack()
}
const place=()=>{
if(!current||card.hidden)return
const area=surface.getBoundingClientRect(),tick=current.getBoundingClientRect()
const left=rail.getBoundingClientRect().left-area.left+36
card.style.left=`${left}px`
card.style.width=`${Math.max(0,Math.min(320,area.width-left-8))}px`
card.style.maxHeight=`${Math.max(0,area.height-16)}px`
const height=card.getBoundingClientRect().height
card.style.top=`${Math.max(8,Math.min(area.height-height-8,tick.top+tick.height / 2-area.top-height / 2))}px`
}
const indexOf=tick=>{
const value=Number.parseInt(tick.getAttribute('data-timeline-index')??'',10)
return Number.isInteger(value)?value:ticks.indexOf(tick)
}
const readPromptsOnScreen=()=>{
if(promptsOnScreen?.every(({prompt})=>prompt.isConnected))return promptsOnScreen
promptsOnScreen=[...surface.querySelectorAll('[data-slot="aui_thread-viewport"] [data-slot="aui_user-message-root"]')]
.map(prompt=>({prompt,text:prompt.querySelector('[data-slot="aui_user-message-text"]')?.textContent||''}))
.filter(({text})=>text.trim()&&!BACKGROUND_NOTE.test(text.trim()))
.map(entry=>({...entry,label:tickLabelFor(entry.text)}))
return promptsOnScreen
}
const turnOnScreen=tick=>{
const prompts=readPromptsOnScreen()
const offset=ticks.length-prompts.length
if(offset<0||prompts.some(({label},index)=>label!==ticks[offset+index].getAttribute('aria-label')))return null
const match=prompts[ticks.indexOf(tick)-offset]
return match&&{text:match.text,turn:match.prompt.closest(TURN)}
}
const answerOnScreen=turn=>{
const bubbles=[...turn.querySelectorAll(ASSISTANT_BUBBLE)].filter(bubble=>bubble.closest(TURN)===turn)
const final=bubbles.findLast(bubble=>bubble.querySelector('[data-slot="aui_msg-actions"]'))??bubbles.at(-1)
return[...(final?.querySelectorAll('[data-slot="aui_assistant-message-content"] > .aui-md')??[])].at(-1)??null
}
const fillFromHistory=tick=>{
if(surface.getAttribute('data-session-anchor')!=='workspace'||typeof host.request!=='function')return
const session=activeRuntimeSession()
if(!session)return
const scope=()=>JSON.stringify([activeRuntimeSession(),activeProfile(),routeSessionId(),labels])
const asked=scope(),at=generation
if(stored?.scope!==asked||Date.now()-stored.time>20_000){
const request={scope:asked,time:Date.now(),turns:null}
request.turns=Promise.resolve()
.then(()=>host.request('session.history',{session_id:session}))
.then(reply=>storedTurns(reply?.messages))
.catch(error=>{
if(stored===request)stored=null
throw error
})
stored=request
}
stored.turns.then(turns=>{
if(at!==generation||current!==tick||!rail.isConnected||card.hidden||scope()!==asked)return
const track=tick.closest('.thread-timeline-track'),pitch=tick.getBoundingClientRect().height
const span=track&&pitch?Math.round(track.getBoundingClientRect().height / pitch):ticks.length
if(turns.length!==span)return
if(ticks.some(other=>other.getAttribute('data-timeline-id')===RAIL_EARLIER_ROW||tickLabelFor(turns[indexOf(other)]?.question)!==other.getAttribute('aria-label')))return
const entry=turns[indexOf(tick)]
question.textContent=entry.question
answer.replaceChildren(previewOfStoredText(entry.answer))
answer.hidden=!entry.answer
place()
}).catch(()=>{ /* The tick's own label stays as the question. */})
}
const open=(tick,y=null)=>{
stopClosing()
if(tick===current){if(y!==null)swell(y);return}
for(const[other,controller]of rails)controller.close(other!==rail)
reread()
if(!ticks.includes(tick))return
current=tick
tick.setAttribute('aria-describedby',[tick.getAttribute('aria-describedby'),card.id].filter(Boolean).join(' '))
rail.setAttribute('data-claude-history-open','')
for(const other of ticks)other.toggleAttribute('data-claude-history-hover',other===tick)
const box=tick.getBoundingClientRect()
swell(y??box.top+box.height / 2)
const shown=turnOnScreen(tick)
question.textContent=shown?.turn?shown.text:tick.getAttribute('aria-label')||''
const text=shown?.turn&&answerOnScreen(shown.turn)
answer.replaceChildren(...(text?[previewOfAnswer(text)]:[]))
answer.hidden=!answer.textContent.trim()
card.hidden=false
place()
if(!shown?.turn)fillFromHistory(tick)
}
const leave=event=>{
if(rail.contains(event.relatedTarget)||card.contains(event.relatedTarget))return
stopClosing()
closing=window.setTimeout(close,120)
}
const handlers={
mouseover:event=>{event.stopPropagation();arrowing=false;const tick=event.target.closest?.('button');if(ticks.includes(tick))open(tick,event.clientY)},
pointermove:event=>{event.stopPropagation();arrowing=false;if(current&&strip.contains(event.target))swell(event.clientY)},
mouseout:event=>{event.stopPropagation();leave(event)},
focusin:event=>{if(ticks.includes(event.target))open(event.target)},
focusout:leave,
keydown:event=>{
if(event.key==='Escape'){close();event.stopPropagation()}
else if(/^(?:ArrowUp|ArrowDown|Home|End)$/.test(event.key))arrowing=true
}
}
rail.addEventListener('mouseover',handlers.mouseover,true)
rail.addEventListener('pointermove',handlers.pointermove,{passive:true})
rail.addEventListener('mouseout',handlers.mouseout,true)
rail.addEventListener('focusin',handlers.focusin)
rail.addEventListener('focusout',handlers.focusout)
rail.addEventListener('keydown',handlers.keydown)
const scrolled=()=>{
wave.track=null
const focused=document.activeElement
if(!arrowing||!strip.contains(focused)){close();return}
reread()
if(!ticks.includes(focused))close()
else if(focused===current)place()
else open(focused)
}
strip.addEventListener('scroll',scrolled,{passive:true})
card.addEventListener('mouseover',stopClosing)
card.addEventListener('mouseout',handlers.mouseout)
const resized=new ResizeObserver(([entry])=>{
rail.style.setProperty('--cs-history-rail-height',`${Math.max(10,entry.contentRect.height-32)}px`)
close()
})
resized.observe(surface)
rails.set(rail,{
surface,close,
reread(){promptsOnScreen=null;reread()},
forget(){close();stored=null},
detach(){
close();stored=null;resized.disconnect()
rail.removeEventListener('mouseover',handlers.mouseover,true)
rail.removeEventListener('pointermove',handlers.pointermove)
rail.removeEventListener('mouseout',handlers.mouseout,true)
rail.removeEventListener('focusin',handlers.focusin)
rail.removeEventListener('focusout',handlers.focusout)
rail.removeEventListener('keydown',handlers.keydown)
strip.removeEventListener('scroll',scrolled)
rail.removeAttribute('data-claude-history-rail')
rail.style.removeProperty('--cs-history-rail-height')
card.remove()
}
})
reread()
}
const TIP='[data-slot="tooltip-content"]'
const markRailTips=()=>{
const described=new Set()
for(const rail of rails.keys())for(const tick of rail.querySelectorAll('.thread-timeline-tick[aria-describedby]'))tick.getAttribute('aria-describedby').split(/\s+/).forEach(id=>described.add(id))
for(const tip of document.querySelectorAll(TIP))setMark(tip,'data-claude-history-native-tip',described.has(tip.querySelector('[role="tooltip"][id]')?.id)&&'')
}
const closeAll=()=>rails.forEach(controller=>controller.close())
const forgetAll=()=>rails.forEach(controller=>controller.forget())
document.querySelectorAll(RAIL).forEach(attach)
window.addEventListener('resize',closeAll)
window.addEventListener('hashchange',closeAll)
const unsubscribe=['activeSessionId','profile','gateway'].map(name=>host.state[name]?.subscribe?.(forgetAll)).filter(off=>typeof off==='function')
return{
observe(records){
let tips=false
const touchedRails=new Set()
for(const record of records){
if(record.type==='childList')for(const node of record.addedNodes){
if(!(node instanceof Element))continue
if(node.matches(RAIL))attach(node)
if(node.firstElementChild)node.querySelectorAll(RAIL).forEach(attach)
tips||=node.matches(TIP)||Boolean(node.firstElementChild&&node.querySelector(TIP))
}
const rail=record.target.closest?.(RAIL)
if(rail)touchedRails.add(rail)
}
for(const rail of touchedRails){
attach(rail)
rails.get(rail)?.reread()
}
if(tips)markRailTips()
for(const[rail,controller]of rails)if(!rail.isConnected||rail.closest('[data-session-anchor]')!==controller.surface){controller.detach();rails.delete(rail)}
},
cleanup(){
window.removeEventListener('resize',closeAll)
window.removeEventListener('hashchange',closeAll)
unsubscribe.forEach(off=>off())
rails.forEach(controller=>controller.detach())
rails.clear()
for(const tip of document.querySelectorAll('[data-claude-history-native-tip]'))tip.removeAttribute('data-claude-history-native-tip')
}
}
}
function watchComposerOverflow(){
const EDITOR='[data-slot="composer-surface"] [data-slot="composer-rich-input"]',MARK='data-claude-composer-overflow'
const editors=new Set()
const check=editor=>setMark(editor,MARK,editor.clientHeight>0&&editor.scrollHeight>editor.clientHeight&&'')
const sizes=new ResizeObserver(entries=>entries.forEach(({target})=>{if(editors.has(target))check(target)}))
return{
refresh(){
for(const editor of editors)if(!editor.isConnected||!editor.matches(EDITOR)){sizes.unobserve(editor);editor.removeAttribute(MARK);editors.delete(editor)}
for(const editor of document.querySelectorAll(EDITOR))if(!editors.has(editor)){editors.add(editor);check(editor);sizes.observe(editor)}
},
cleanup(){
sizes.disconnect()
editors.forEach(editor=>editor.removeAttribute(MARK))
editors.clear()
}
}
}
const LIVE_STATUS='[role="status"][aria-live="polite"]'
const VOICE_GHOST='[data-claude-playback-hold], [data-claude-playback-exit]'
const VOICE_LINGER_MS=250
const VOICE_SLIDE_MS=240
function createVoiceLane(stopped){
const docks=new Set(),timers=new Set(),slidIn=new WeakSet()
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
const after=(ms,run)=>{const timer=window.setTimeout(()=>{timers.delete(timer);run()},ms);timers.add(timer);return timer}
const cancel=timer=>{window.clearTimeout(timer);timers.delete(timer)}
const dockOf=node=>node?.closest?.('[data-slot="composer-dock"]')??null
const placeLane=dock=>{
if(stopped()||!dock?.isConnected)return
const fade=dock.querySelector(':scope > [data-slot="composer-root"]')?.querySelector('[data-slot="composer-fade"]')
if(!fade)return
if(!fade.querySelector(':scope > [data-claude-playback-floating="true"]')){
fade.style.removeProperty('--cs-audio-lane-top')
fade.removeAttribute('data-claude-audio-lane')
return
}
const dockBox=dock.getBoundingClientRect(),fadeBox=fade.getBoundingClientRect()
if(dockBox.width<=0||fadeBox.width<=0)return
const top=`${dockBox.top-fadeBox.top}px`
if(fade.style.getPropertyValue('--cs-audio-lane-top')!==top)fade.style.setProperty('--cs-audio-lane-top',top)
fade.setAttribute('data-claude-audio-lane','true')
}
const sizes=new ResizeObserver(entries=>{if(!stopped())entries.forEach(entry=>placeLane(entry.target))})
const float=row=>{
row.setAttribute('data-claude-playback-floating','true')
row.setAttribute(row.querySelector(':scope > button')?'data-claude-audio-playback':'data-claude-audio-dictation','true')
placeLane(dockOf(row))
}
const unfloat=row=>{
const dock=dockOf(row)
for(const name of['data-claude-playback-floating','data-claude-audio-playback','data-claude-audio-dictation'])row.removeAttribute(name)
placeLane(dock)
}
const ghostOf=row=>{
const ghost=row.cloneNode(true)
ghost.removeAttribute('data-claude-playback-enter')
ghost.setAttribute('data-claude-playback-hold','true')
ghost.setAttribute('aria-hidden','true')
ghost.inert=true
for(const button of ghost.querySelectorAll('button')){button.disabled=true;button.tabIndex=-1}
const from=row.querySelectorAll('canvas'),to=ghost.querySelectorAll('canvas')
to.forEach((canvas,index)=>{
canvas.width=from[index].width;canvas.height=from[index].height
try{canvas.getContext('2d')?.drawImage(from[index],0,0)}catch{ /* a tainted canvas stays blank */}
})
return ghost
}
return{
rowsIn(node){
if(!(node instanceof Element))return[]
const rows=[...node.querySelectorAll(LIVE_STATUS)].filter(row=>row.parentElement?.matches('[data-slot="composer-fade"]'))
if(node.matches(LIVE_STATUS)&&(node.parentElement?.matches('[data-slot="composer-fade"]')||node.hasAttribute('data-claude-playback-floating')))rows.unshift(node)
return rows
},
arrived(row){
if(stopped()||row.matches(VOICE_GHOST)||slidIn.has(row))return
slidIn.add(row)
float(row)
const lingering=row.parentElement?.querySelector(`:scope > :is(${VOICE_GHOST})`)
if(lingering){lingering.claudeDropGhost?.();lingering.remove();return}
if(reducedMotion.matches)return
row.setAttribute('data-claude-playback-enter','true')
let timer=0
const done=()=>{
cancel(timer)
row.removeEventListener('animationend',onOwnAnimationEnd)
row.removeAttribute('data-claude-playback-enter')
}
const onOwnAnimationEnd=event=>{if(event.target===row)done()}
row.addEventListener('animationend',onOwnAnimationEnd)
timer=after(VOICE_SLIDE_MS+80,done)
},
left(row,parent,next){
if(stopped()||row.matches(VOICE_GHOST)||!parent?.closest?.('[data-slot="composer-surface"]'))return
const ghost=ghostOf(row),pending=new Set()
if(next?.parentNode===parent)parent.insertBefore(ghost,next)
else parent.appendChild(ghost)
placeLane(dockOf(parent))
const drop=()=>{
pending.forEach(cancel)
ghost.removeEventListener('animationend',onOwnAnimationEnd)
delete ghost.claudeDropGhost
const dock=dockOf(ghost)
ghost.remove()
placeLane(dock)
}
ghost.claudeDropGhost=drop
const onOwnAnimationEnd=event=>{if(event.target===ghost)drop()}
ghost.addEventListener('animationend',onOwnAnimationEnd)
pending.add(after(VOICE_LINGER_MS,()=>{
if(reducedMotion.matches){drop();return}
pending.add(after(0,()=>{
if(!ghost.isConnected)return
ghost.setAttribute('data-claude-playback-exit','true')
pending.add(after(VOICE_SLIDE_MS+80,drop))
}))
}))
},
refresh(){
const current=new Set(document.querySelectorAll('[data-slot="composer-dock"]'))
for(const dock of docks)if(!current.has(dock)){sizes.unobserve(dock);docks.delete(dock)}
for(const dock of current){
if(!docks.has(dock)){docks.add(dock);sizes.observe(dock)}
placeLane(dock)
}
},
cleanup(){
timers.forEach(timer=>window.clearTimeout(timer))
timers.clear()
sizes.disconnect()
docks.clear()
for(const row of document.querySelectorAll('[data-claude-playback-enter]'))row.removeAttribute('data-claude-playback-enter')
for(const ghost of document.querySelectorAll(VOICE_GHOST)){ghost.claudeDropGhost?.();ghost.remove()}
for(const row of document.querySelectorAll('[data-claude-playback-floating]'))unfloat(row)
for(const fade of document.querySelectorAll('[data-claude-audio-lane]')){fade.style.removeProperty('--cs-audio-lane-top');fade.removeAttribute('data-claude-audio-lane')}
}
}
}
function createLiveTails(stopped,widthChanged){
const threads=new Map()
const contentWidths=new WeakMap()
const contentResizes=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
let changed=false
for(const entry of entries){
const lastWidth=contentWidths.get(entry.target)
contentWidths.set(entry.target,entry.contentRect.width)
if(lastWidth!==undefined&&lastWidth!==entry.contentRect.width)changed=true
}
if(changed&&!stopped())widthChanged()
}):null
const watchContent=(tail,content)=>{
if(content===tail.content)return
if(tail.content)contentResizes?.unobserve(tail.content)
tail.content=content
if(content)contentResizes?.observe(content)
}
const judge=(viewport,tail)=>{
tail.timer=0
if(!viewport.isConnected||!tail.turn?.isConnected)return
tail.atBottom=viewport.scrollHeight-viewport.clientHeight-viewport.scrollTop<=48
setMark(tail.turn,'data-claude-live-tail',tail.atBottom&&'true')
}
const follow=viewport=>{
const tail={turn:null,atBottom:true,timer:0}
tail.scrolled=()=>{
if(stopped())return
tail.atBottom=false
tail.turn?.removeAttribute('data-claude-live-tail')
window.clearTimeout(tail.timer)
tail.timer=window.setTimeout(()=>judge(viewport,tail),120)
}
viewport.addEventListener('scroll',tail.scrolled,{passive:true})
threads.set(viewport,tail)
return tail
}
const unfollow=(viewport,tail)=>{
window.clearTimeout(tail.timer)
viewport.removeEventListener('scroll',tail.scrolled)
tail.turn?.removeAttribute('data-claude-live-tail')
watchContent(tail,null)
threads.delete(viewport)
}
const newestTurnBlock=content=>{
for(let block=content?.lastElementChild;block;block=block.previousElementSibling){
if(block.matches(TURN)&&promptMessageId(block))return block
if([...block.querySelectorAll(TURN)].some(promptMessageId))return block
}
return null
}
return{
refresh(){
const viewports=new Set(document.querySelectorAll('[data-slot="aui_thread-viewport"]'))
for(const[viewport,tail]of threads)if(!viewports.has(viewport))unfollow(viewport,tail)
for(const viewport of viewports){
const tail=threads.get(viewport)??follow(viewport)
const content=viewport.querySelector('[data-slot="aui_thread-content"]')
watchContent(tail,content)
const turn=newestTurnBlock(content)
if(turn!==tail.turn){
tail.turn?.removeAttribute('data-claude-live-tail')
tail.turn=turn
if(tail.atBottom)turn?.setAttribute('data-claude-live-tail','true')
}
window.clearTimeout(tail.timer)
tail.timer=window.setTimeout(()=>judge(viewport,tail),0)
}
},
cleanup(){threads.forEach((tail,viewport)=>unfollow(viewport,tail));contentResizes?.disconnect()}
}
}
const RUNTIME_HANDOFF_KEY='__hermesClaudeChatLookRuntimeHandoff'
const TURNS_PER_SLICE=8
const TRANSCRIPT_SIGNALS=[
'[data-slot="aui_user-message-root"]',ASSISTANT_BUBBLE,'[data-role="system"][data-slot="aui_system-message-root"]',TURN,
'[data-slot="aui_msg-actions"]','[data-slot="tool-block"]','[data-slot="aui_thinking-disclosure"]','[data-slot="aui_changed-files"]',
'[data-slot="aui_generated-image"]',...ASKS_THE_USER,'[data-slot="tool-approval-inline"]','[data-slot="tool-approval-stack"]',
'[data-slot="tool-approval-card"]','[role="status"]','[data-slot="dropdown-menu-content"][role="menu"]','[data-slot="composer-dock"]',
'[data-slot="composer-root"]','[data-session-anchor]'
].join(', ')
const signals=node=>node instanceof Element&&(node.matches(TRANSCRIPT_SIGNALS)||Boolean(node.firstElementChild&&node.querySelector(TRANSCRIPT_SIGNALS)))
const COMPOSER_PARTS='[data-slot="composer-dock"], [data-slot="composer-root"]'
const reachesComposer=node=>Boolean(node?.closest?.(COMPOSER_PARTS)||node?.matches?.('[data-slot="dropdown-menu-content"][role="menu"]')
||(node?.firstElementChild&&node.querySelector('[data-slot="dropdown-menu-content"][role="menu"], [data-slot="composer-dock"]')))
function installTranscriptRuntime(afterLastCleanup=null){
const previous=window[RUNTIME_HANDOFF_KEY]
if(previous){window.clearTimeout(previous.timer);delete window[RUNTIME_HANDOFF_KEY]}
let stopped=false
const isStopped=()=>stopped
const previews=installHistoryPreviews(),overflow=watchComposerOverflow(),voice=createVoiceLane(isStopped),tails=createLiveTails(isStopped,()=>resized())
const turnsDue=new Set(),promptsDue=new Set()
let everyTurn=true,everyPrompt=false,composerDue=true,frame=0,slice=0,sliceIsIdle=false
const queueTurn=turn=>{if(turn?.matches?.(TURN))turnsDue.add(turn)}
const work=deadline=>{
slice=0
if(stopped)return
if(everyTurn){everyTurn=false;document.querySelectorAll(TURN).forEach(queueTurn)}
if(everyPrompt){
everyPrompt=false
for(const clamp of document.querySelectorAll(`${TURN} > [data-role="user"] .sticky-human-clamp`))promptsDue.add(clamp.closest(TURN))
}
const approval=turnsDue.size&&document.documentElement.getAttribute('data-claude-clean-transcript')==='on'?turnAwaitingApproval():null
let done=0
const room=()=>done<TURNS_PER_SLICE&&(done===0||deadline.timeRemaining()>1)
const foldHeight=promptFoldHeight()
for(const turn of turnsDue){
if(!room())break
turnsDue.delete(turn);promptsDue.delete(turn)
if(!turn.isConnected)continue
hideImageNotes(turn);foldLongPrompt(turn,foldHeight);settleCleanTurn(turn,approval)
done++
}
for(const turn of promptsDue){
if(!room())break
promptsDue.delete(turn)
if(!turn.isConnected)continue
foldLongPrompt(turn,foldHeight)
done++
}
if(turnsDue.size||promptsDue.size)planSlice()
}
const planSlice=()=>{
if(slice||stopped)return
sliceIsIdle=typeof window.requestIdleCallback==='function'
slice=sliceIsIdle?window.requestIdleCallback(work,{timeout:800}):window.setTimeout(()=>work({timeRemaining:()=>4}),16)
}
const pass=()=>{
frame=0
if(stopped)return
planSlice()
tails.refresh()
if(composerDue){composerDue=false;markComposerParts();overflow.refresh();voice.refresh()}
}
const soon=()=>{if(!frame&&!stopped)frame=window.requestAnimationFrame(pass)}
const resync=()=>{if(stopped)return;everyTurn=true;composerDue=true;soon()}
let session=activeRuntimeSession(),profile=activeProfile(),gateway=hermesState('gateway','')
const unsubscribe=[
host.state.activeSessionId?.subscribe?.(value=>{if(String(value||'')!==session){session=String(value||'');resync()}}),
host.state.profile?.subscribe?.(value=>{if(String(value||'default')!==profile){profile=String(value||'default');resync()}}),
host.state.gateway?.subscribe?.(value=>{
const reconnected=Boolean(gateway)&&gateway!=='open'&&String(value||'')==='open'
gateway=String(value||'')
if(reconnected)resync()
}),
host.onEvent?.('session.info',event=>{if(!stopped&&String(event.session_id||'')===activeRuntimeSession())resync()})
].filter(off=>typeof off==='function')
const sorted=records=>{
previews.observe(records)
let due=false
for(const record of records){
const target=record.target instanceof Element?record.target:record.target.parentElement
if(!target||target.closest('[data-claude-user-expand], [data-slot="sidebar"]'))continue
const turn=target.closest(TURN),composer=target.closest('[data-slot="composer-dock"], [data-slot="composer-root"]')
if(record.type==='attributes'){
const name=record.attributeName
if((name==='data-clamped'&&target.closest('[data-role="user"]'))||(name==='role'&&target.matches('[role="status"]'))||(name==='data-streaming'&&target.matches('[data-role="assistant"]'))){queueTurn(turn);due=true}
else if(composer){composerDue=true;due=true}
continue
}
if(target.closest('[data-slot="composer-rich-input"]'))continue
const added=[...record.addedNodes].filter(node=>node instanceof Element),removed=[...record.removedNodes].filter(node=>node instanceof Element)
if(target.closest('[data-slot="composer-surface"]')){
added.forEach(node=>voice.rowsIn(node).forEach(row=>voice.arrived(row)))
removed.forEach(node=>voice.rowsIn(node).forEach(row=>voice.left(row,target,record.nextSibling)))
}
const changed=[...added,...removed],meaningful=changed.some(node=>signals(node)||holdsAnswerText(node))
if(turn&&(meaningful||target.closest('[data-role="user"]'))){queueTurn(turn);due=true}
if(meaningful)due=true
if(composer&&!target.closest('[data-slot="composer-rich-input"], textarea')){composerDue=true;due=true}
for(const node of changed){
if(inSidebar(node))continue
if(holdsTurns(node)){
due=true
if(node.matches('[data-session-anchor], [data-slot="aui_thread-content"]'))everyTurn=true
else turnsWithin(node).forEach(queueTurn)
}
if(reachesComposer(node)){composerDue=true;due=true}
}
}
if(due)soon()
}
const observer=new MutationObserver(sorted)
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-label','role','data-clamped','data-streaming']})
for(const row of document.querySelectorAll(`[data-slot="composer-fade"] > ${LIVE_STATUS}`))voice.arrived(row)
const resized=()=>{everyPrompt=true;composerDue=true;soon()}
window.addEventListener('resize',resized)
window.addEventListener('hashchange',resync)
window.addEventListener(CLEAN_TRANSCRIPT_CHANGED,resync)
resync()
return()=>{
stopped=true
window.cancelAnimationFrame(frame)
if(slice)sliceIsIdle?window.cancelIdleCallback?.(slice):window.clearTimeout(slice)
observer.disconnect()
previews.cleanup();overflow.cleanup();voice.cleanup();tails.cleanup()
window.removeEventListener('resize',resized)
window.removeEventListener('hashchange',resync)
window.removeEventListener(CLEAN_TRANSCRIPT_CHANGED,resync)
unsubscribe.forEach(off=>off())
const handoff={timer:0}
handoff.timer=window.setTimeout(()=>{
if(window[RUNTIME_HANDOFF_KEY]!==handoff)return
document.querySelectorAll('[data-slot="aui_user-message-root"]').forEach(unfoldPrompt)
unsettleCleanTurns()
showImageNotes()
unmarkComposerParts()
afterLastCleanup?.()
delete window[RUNTIME_HANDOFF_KEY]
},300)
window[RUNTIME_HANDOFF_KEY]=handoff
}
}
function installTitlebarAlignment(){
const HEADER_HAIRLINE_HEIGHT=1
const DEFAULT_BAR_HEIGHT=45
const currentBarHeight=()=>Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cs-bar-height'))||DEFAULT_BAR_HEIGHT
const watched=new Set(),shifted=new Set()
let frame=0,stopped=false,sidebarBand=null,toolsRow=null
const unshift=cluster=>{
cluster.style.removeProperty('--cs-titlebar-offset')
cluster.removeAttribute('data-claude-titlebar-aligned')
shifted.delete(cluster)
}
const bandUnder=(cluster,box,headers)=>{
const centre=box.left+box.width / 2
const windowBand={top:0,height:currentBarHeight()*box.height /(cluster.offsetHeight||box.height||1)}
if(cluster.dataset.titlebarCluster==='left'){
const own=headers.find(header=>header.parentElement.dataset.treeGroup==='grp-sessions')?.getBoundingClientRect()
if(own?.width>0&&own.height>0)sidebarBand={top:own.top,height:own.height}
if(document.documentElement.hasAttribute('data-claude-sidebar-folded'))return sidebarBand??windowBand
}
const topHeader=headers.map(header=>[header,header.getBoundingClientRect()])
.find(([header,rect])=>rect.width>0&&rect.height>0&&rect.top<windowBand.height / 2&&centre>=rect.left&&centre<=rect.right&&getComputedStyle(header).visibility!=='hidden')?.[1]
return topHeader??(cluster.dataset.titlebarCluster==='right'?windowBand:null)
}
const align=()=>{
frame=0
if(stopped)return
const clusters=[...document.querySelectorAll('[data-titlebar-cluster]')],headers=[...document.querySelectorAll('[data-window-top] > [data-panel-header]')]
const rightCluster=clusters.find(cluster=>cluster.dataset.titlebarCluster==='right')
const label=rightCluster?.getAttribute('aria-label')
const tools=label?[...rightCluster.parentElement.children].find(node=>node!==rightCluster&&!node.hasAttribute('data-titlebar-cluster')&&node.getAttribute('aria-label')===label)??null:null
if(tools!==toolsRow){
toolsRow?.removeAttribute('data-claude-titlebar-tools')
toolsRow?.style.removeProperty('--cs-titlebar-tools-top')
tools?.setAttribute('data-claude-titlebar-tools','')
toolsRow=tools
}
const present=new Set([...clusters,...headers,...(tools?[tools]:[])])
for(const element of watched)if(!present.has(element)){sizes.unobserve(element);watched.delete(element)}
for(const element of present)if(!watched.has(element)){sizes.observe(element);watched.add(element)}
for(const cluster of shifted)if(!clusters.includes(cluster))unshift(cluster)
const shifts=clusters.map(cluster=>{
const box=cluster.getBoundingClientRect(),band=box.width&&box.height&&document.documentElement.dataset.claudeChatLook==='true'?bandUnder(cluster,box,headers):null
if(!band)return[cluster,null,0]
const scale=box.height / cluster.offsetHeight,before=Number.parseFloat(cluster.style.getPropertyValue('--cs-titlebar-offset'))||0
const bandCentre=band.top+(band.height-HEADER_HAIRLINE_HEIGHT*scale)/ 2
return[cluster,Math.round((before+(bandCentre-box.top-box.height / 2)/ scale)*100)/ 100,before]
})
const right=rightCluster?.getBoundingClientRect(),row=tools?.getBoundingClientRect()
const start=right?.width>0?`${Math.floor(right.left)}px`:null
const toolsStart=start&&row?.width>0?`${Math.floor(right.left-4-row.width)}px`:null
for(const[name,value]of[['--cs-right-controls-start',start],['--cs-titlebar-tools-start',toolsStart]]){
if(document.documentElement.style.getPropertyValue(name)===(value??''))continue
if(value)document.documentElement.style.setProperty(name,value)
else document.documentElement.style.removeProperty(name)
}
for(const[cluster,offset,before]of shifts){
if(offset===null||Math.abs(offset)<0.02)unshift(cluster)
else if(Math.abs(offset-before)>0.02||!shifted.has(cluster)){
cluster.style.setProperty('--cs-titlebar-offset',`${offset}px`)
cluster.setAttribute('data-claude-titlebar-aligned','')
shifted.add(cluster)
}
}
const line=tools&&rightCluster?getComputedStyle(rightCluster).top:''
if(tools&&tools.style.getPropertyValue('--cs-titlebar-tools-top')!==line)tools.style.setProperty('--cs-titlebar-tools-top',line)
}
const soon=()=>{if(!stopped&&!frame)frame=window.requestAnimationFrame(align)}
const sizes=new ResizeObserver(soon)
const PARTS='[data-titlebar-cluster], [data-window-top], [data-panel-header]'
const touches=node=>node.nodeType===Node.ELEMENT_NODE&&(node.matches(PARTS)||Boolean(node.querySelector(PARTS))||(node.hasAttribute('aria-label')&&Boolean(node.parentElement?.querySelector(':scope > [data-titlebar-cluster]'))))
const REDRAWN_REGIONS=".xterm, [data-slot='thread'], .cm-editor, [contenteditable='true'], textarea"
const movesTitlebar=record=>{
if(record.type==='attributes')return true
if(record.target.closest?.(REDRAWN_REGIONS))return false
return Boolean(record.target.closest?.('[data-panel-header]'))||[...record.addedNodes,...record.removedNodes].some(touches)
}
const changes=new MutationObserver(records=>{
if(records.some(movesTitlebar))soon()
})
changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-window-top']})
changes.observe(document.documentElement,{attributes:true,attributeFilter:['data-claude-sidebar-folded']})
window.addEventListener('resize',soon)
align()
return()=>{
stopped=true
window.cancelAnimationFrame(frame)
sizes.disconnect();changes.disconnect()
window.removeEventListener('resize',soon)
shifted.forEach(unshift)
toolsRow?.removeAttribute('data-claude-titlebar-tools')
toolsRow?.style.removeProperty('--cs-titlebar-tools-top')
document.documentElement.style.removeProperty('--cs-right-controls-start')
document.documentElement.style.removeProperty('--cs-titlebar-tools-start')
}
}
function installPetPassthrough(){
const PET_CANVAS_SELECTOR="canvas:is([aria-label$=' pet'], [aria-label='pet'])"
const CONTROL_SELECTOR="button, a[href], input, textarea, select, [role='button'], [role='menuitem'], [role='tab']"
const PASSTHROUGH_ATTRIBUTE='data-claude-pet-passthrough'
const PET_LOOKUP_INTERVAL_MS=500
let passthroughHost=null
let petCanvas=null
let lastPetLookup=-Infinity
const releaseHost=()=>{
passthroughHost?.removeAttribute(PASSTHROUGH_ATTRIBUTE)
passthroughHost=null
}
const findPetCanvas=timeStamp=>{
if(petCanvas?.isConnected)return petCanvas
if(timeStamp-lastPetLookup<PET_LOOKUP_INTERVAL_MS)return null
lastPetLookup=timeStamp
petCanvas=document.querySelector(PET_CANVAS_SELECTOR)
return petCanvas
}
const onMouseMove=event=>{
if(event.buttons!==0)return
const canvas=findPetCanvas(event.timeStamp)
const host=canvas?.closest("[style*='position: fixed']")
if(!canvas||!host)return releaseHost()
const box=canvas.getBoundingClientRect()
const overPet=event.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom
const controlBeneath=overPet&&document.elementsFromPoint(event.clientX,event.clientY).some(element=>!host.contains(element)&&element.matches(CONTROL_SELECTOR))
if(!controlBeneath)return releaseHost()
host.setAttribute(PASSTHROUGH_ATTRIBUTE,'')
passthroughHost=host
}
document.addEventListener('mousemove',onMouseMove,true)
return()=>{
document.removeEventListener('mousemove',onMouseMove,true)
releaseHost()
}
}
const ROOT_SETTING_MARKS=['data-claude-composer-width','data-claude-pinned-user-messages','data-claude-clean-transcript','data-claude-ascii-glyphs']
function installChatStyleRuntime({repeat=null}={}){
const root=document.documentElement
const style=document.getElementById(STYLE_ID)??document.head.appendChild(Object.assign(document.createElement('style'),{id:STYLE_ID}))
const sheetText=CSS+BROWSER_PALETTE_CSS+CLAUDE_CODE_LAYOUT_CSS+UPDATE_CSS
let labelsSignature=hermesLabelAlternatives().signature
style.textContent=localizedLabels(sheetText)
const relocalizeSheet=()=>{
if(hermesLabelAlternatives.cache)hermesLabelAlternatives.cache.checkedAt=null
const signature=hermesLabelAlternatives().signature
if(signature===labelsSignature)return false
labelsSignature=signature
style.textContent=localizedLabels(sheetText)
return true
}
const stopRelocalizing=repeat?repeat(()=>{
const textStyle=document.getElementById('claude-chat-look-text')
if(relocalizeSheet()&&textStyle)textStyle.textContent=skinTextCss()
},2000):()=>{}
let relocalizeFrame=0
const stopLocaleWatch=onSkinLanguageChange(window,()=>{
window.cancelAnimationFrame(relocalizeFrame)
relocalizeFrame=window.requestAnimationFrame(relocalizeSheet)
})
style.setAttribute('data-claude-chat-look-build',BUILD_ID)
root.setAttribute('data-claude-chat-look','true')
root.setAttribute('data-claude-chat-look-build',BUILD_ID)
showSettingsOnRoot()
syncAsciiBackdropRoot()
const stopTitlebar=installTitlebarAlignment()
const stopPetPassthrough=installPetPassthrough()
const stopTranscript=installTranscriptRuntime(()=>{
style.remove()
for(const name of['data-claude-chat-look',...ROOT_SETTING_MARKS])root.removeAttribute(name)
for(const name of['data-claude-chat-look-build','data-claude-chat-look-runtime'])if(root.getAttribute(name)===BUILD_ID)root.removeAttribute(name)
})
root.setAttribute('data-claude-chat-look-runtime',BUILD_ID)
console.info(`[claude-chat-look] activated ${BUILD_ID}`)
return()=>{
stopRelocalizing()
stopLocaleWatch()
window.cancelAnimationFrame(relocalizeFrame)
stopTitlebar()
stopPetPassthrough()
stopTranscript()
}
}
const CLAUDE_HAS_MARKS=[
['tour-sidebar-nav','[data-tour=\'sessions-sidebar\'] [data-sidebar=\'menu-button\']',':has([data-tour^=\'sidebar-nav-\'])','[data-tour=\'sessions-sidebar\']'],
['tour-sidebar-nav-new-session','[data-tour=\'sessions-sidebar\'] [data-sidebar=\'menu-button\']',':has([data-tour=\'sidebar-nav-new-session\'])','[data-tour=\'sessions-sidebar\']'],
['child-model-pair-expanded','[data-slot=\'composer-root\'] div',':has(> :is(button[data-tour=\'model-pill\'], [data-claude-model-paired])[aria-expanded=\'true\'])','[data-slot=\'composer-root\']'],
['child-start-voice','[data-slot=\'composer-root\'] span',':has(> button[aria-label=\'Start voice conversation\'])','[data-slot=\'composer-root\']'],
['tab-busy','[data-zone-tabstrip=\'grp-main\'] [role=\'tab\'] > .pane-tab-content > span.ml-2:first-child',':has([role=\'status\'], [class*=\'animate-\'])','[data-zone-tabstrip=\'grp-main\']'],
['popper-layer','[data-radix-popper-content-wrapper]',':has(> [class*=\'z-(--z-\'], > [class*=\'z-[calc(\'])','[data-radix-popper-content-wrapper]'],
["tab-close","[role='tab'] > span",":has(> button[aria-label='Close'])","[role='tab']"],
["tab-labelled-button","[role='tab'] > span",":has(> button[aria-label])","[role='tab']"],
["child-add-context","[data-slot='composer-root'] [data-slot='composer-fade'] > div:last-child > div",":has(> button > .codicon-add)","[data-slot='composer-root']"],
["dictation-anchor","[data-slot='composer-root'] [data-slot='fan-menu-anchor']",":has(button:is([aria-label='Voice dictation'], [aria-label='Stop dictation'], [aria-label='Transcribing dictation']))","[data-slot='composer-root']"],
["child-terminals-list","[class*='group/rail']",":has(> ul[aria-label='Terminals'])","[class*='group/rail']"],
["sidebar-group-kept","[data-sessions-mode] > [data-slot='sidebar-group']",":has([data-slot='sidebar-group-content'], [aria-label='Filters'], .codicon-pin)","[data-sessions-mode]"],
["terminal-minimized-column","[data-tree-split]>div",":has(> [data-tree-split] > div[style*='flex: 0 0 auto'] > [data-tree-group='grp-terminal'])","[data-tree-split]"],
["nested-visible-pane","[data-tree-split]>div",":has(> [data-tree-split] > div:not([style*='display: none']) > [data-tree-split] > div:not([style*='display: none']) > [data-tree-group]:not([data-tree-group='grp-files']))","[data-tree-split]"],
["nested-hidden-split","[data-tree-split]>div",":has(> [data-tree-split] > div[style*='display: none'] > [data-tree-split])","[data-tree-split]"],
['trailing-button','[data-slot=\'composer-root\'] [data-slot=\'composer-fade\']',':has(> div:last-child > div[class*=\'[grid-area:controls]\'] button[type=\'submit\'])','[data-slot=\'composer-root\']'],
['queue','[data-slot=\'composer-root\'] [data-slot=\'composer-fade\']',':has(> div:last-child button > .tabler-icon-layers-intersect-2)','[data-slot=\'composer-root\']'],
['slot-composer-rich-input','[data-slot=\'composer-root\'] [data-slot=\'composer-fade\'] > div:last-child > div',':has([data-slot=\'composer-rich-input\'])','[data-slot=\'composer-root\']'],
['tree-tab-workspace','[data-tree-split] > div > [data-tree-group]:not([data-tree-group=\'grp-sessions\']):not([data-tree-group=\'grp-main\'])[data-window-top], [data-tree-split] > div > [data-tree-group]:not([data-tree-group=\'grp-sessions\']):not([data-tree-group=\'grp-main\'])',':has([data-tree-tab=\'workspace\'])','[data-tree-split]'],
['child-tree-split-div-tree-group-grp-files','[data-tree-split]>div',':has(> [data-tree-split] > div > [data-tree-group=\'grp-files\'])','[data-tree-split]'],
['child-tree-split-div-not-style-display-none-tree-gro','[data-tree-split]>div',':has(> [data-tree-split] > div:not([style*=\'display: none\']) > [data-tree-group]:not([data-tree-group=\'grp-files\']))','[data-tree-split]'],
['child-claude-preview-column-claude-side-column','[data-tree-split]',':has(> [data-claude-preview-column], > [data-claude-side-column])','[data-tree-split]'],
['next-tree-group-grp-sessions','[data-claude-grip]',':has(+ [data-tree-group=\'grp-sessions\'])',null],
['child-tree-group-grp-terminal','[data-tree-split] > div + div',':has(> [data-tree-group=\'grp-terminal\'])','[data-tree-split]'],
['tree-tab-terminal-role-tab','[data-zone-tabstrip]',':has([data-tree-tab=\'terminal\'][role=\'tab\'])','[data-zone-tabstrip]'],
['child-claude-mode-rendered','[data-claude-file-name]',':has(> [data-claude-mode=\'rendered\'])','[data-claude-file-name]'],
['child-claude-mode-source','[data-claude-file-name]',':has(> [data-claude-mode=\'source\'])','[data-claude-file-name]'],
['child-project-tree','[data-tree-group=\'grp-files\'] div',':has(> [data-project-tree])','[data-tree-group=\'grp-files\']'],
['child-tree-group-grp-sessions-tree-group-grp-main','[data-tree-split] > div',':has(> [data-tree-group=\'grp-sessions\'], > [data-tree-group=\'grp-main\'])','[data-tree-split]'],
['reorder-live','[data-tour=\'sessions-sidebar\'] [class~=\'row-hover\']',':has([data-reorder-handle] :is([role=\'status\'], [class*=\'bg-(--ui-accent)\'], [class*=\'border\']))','[data-tour=\'sessions-sidebar\']'],
['search-field','[data-tour=\'sessions-sidebar\'] [data-slot=\'sidebar-content\'] > div > div',':has(> input[type=\'text\'])','[data-tour=\'sessions-sidebar\']'],
['child-tool-summary','[data-tool-group]',':has(> [data-tool-summary])','[data-tool-group]'],
['tool-ticker','[data-tool-group] > div:not([data-tool-summary]):not(.tool-ticker)',':has(.tool-ticker)','[data-tool-group]'],
['glyph-spinner','[data-tool-row] [role=\'status\']',':has(.glyph-spinner)','[data-tool-row]'],
['tool-row-role-status-glyph-spinner','[data-tool-group]',':has([data-tool-row] [role=\'status\'] .glyph-spinner)','[data-tool-group]'],
['child-cmdk-root','[role=\'dialog\']',':has(> [cmdk-root])','[role=\'dialog\']'],
['child-tree-group-grp-sessions','[data-tree-split] > div:not([style*=\'display: none\']):not([style*=\'flex: 0 0\']):not([style*=\'flex:0 0\']), [data-tree-split] > div:not([style*=\'display: none\'])',':has(> [data-tree-group=\'grp-sessions\'])','[data-tree-split]'],
['slot-message','[data-tree-group]',':has([data-slot*=\'message\'])','[data-tree-group]'],
['child-button-tour-model-pill-claude-model-paired','[data-slot=\'composer-root\'] div',':has(> button[data-tour=\'model-pill\'] + [data-claude-model-paired])','[data-slot=\'composer-root\']'],
['child-claude-mode','[data-claude-file-name]',':has(> [data-claude-mode])','[data-claude-file-name]'],
['streaming','[data-slot=\'aui_turn-pair\'] > [data-slot=\'aui_response-group\']',':has([data-slot=\'aui_message-streaming-marker\'])','[data-slot=\'aui_turn-pair\']'],
['slot-aui-directive-image-slot-aui-embedded-image','[data-slot=\'aui_turn-pair\'] > [data-role=\'user\'] + *:not([data-role])',':has([data-slot=\'aui_directive-image\'], [data-slot=\'aui_embedded-image\'])','[data-slot=\'aui_turn-pair\']'],
['child-button-first-child-span-first-child-is-img-svg','[data-slot=\'composer-attachments\'] .group\\/attachment',':has(> button:first-child > span:first-child > :is(img, svg.icon-tabler-photo))','[data-slot=\'composer-attachments\']'],
['child-button-first-child-img','[data-slot=\'composer-attachments\'] .group\\/attachment',':has(> button:first-child img)','[data-slot=\'composer-attachments\']'],
['zone-tabstrip','[data-tree-group=\'grp-main\'] > [data-panel-header], [data-window-top] > [data-panel-header], [data-tree-group=\'grp-main\'][data-window-top] > [data-panel-header]',':has([data-zone-tabstrip])','[data-tree-group=\'grp-main\'], [data-window-top], [data-tree-group=\'grp-main\'][data-window-top]'],
['child-claude-audio-dictation-true','[data-slot=\'composer-fade\']',':has(> [data-claude-audio-dictation=\'true\'])','[data-slot=\'composer-fade\']'],
['child-claude-audio-playback-true','[data-slot=\'composer-fade\']',':has(> [data-claude-audio-playback=\'true\'])','[data-slot=\'composer-fade\']'],
['child-button','[data-slot=\'composer-surface\'] [role=\'status\'][aria-live=\'polite\'], [data-slot=\'composer-fade\'] > [role=\'status\'][aria-live=\'polite\']',':has(> button)','[data-slot=\'composer-surface\'], [data-slot=\'composer-fade\']'],
['child-div-codicon-error','[data-slot=\'composer-status-stack\'] [data-slot=\'status-stack-section\'] > [role=\'alert\']',':has(> div > .codicon-error)','[data-slot=\'composer-status-stack\']'],
['claude-task-section-true','[data-claude-status-card=\'true\']',':has([data-claude-task-section=\'true\'])','[data-claude-status-card=\'true\']'],
['child-status-row-icon-codicon-comment','[data-slot=\'composer-status-stack\'] [data-slot=\'status-row\']',':has(> .status-row-icon > .codicon-comment)','[data-slot=\'composer-status-stack\']'],
['child-panel-header','[data-tree-group=\'grp-main\']',':has(> [data-panel-header])','[data-tree-group=\'grp-main\']'],
['chat-surface','[data-tree-group=\'grp-main\']',':has([data-chat-surface]:not([data-pane-hidden] *))','[data-tree-group=\'grp-main\']'],
['child-button-label','[data-tree-group]:not([data-tree-group=\'grp-sessions\']) [data-zone-tabstrip] [role=\'tab\'] > span:last-child, [data-tree-group]:not([data-tree-group=\'grp-sessions\']) [data-zone-tabstrip] [data-slot=\'pane-tab\'][data-closeable]:not([data-vertical=\'true\']) > span:last-child',':has(> button[aria-label])','[data-zone-tabstrip]'],
['child-div-input-slot-input','aside[data-preview-browser] > div:first-child > div',':has(> div > input[data-slot=\'input\'])','aside[data-preview-browser]'],
['sessions-overlay','[data-narrow-overlay]',':has([data-narrow-overlay-tab=\'sessions\'])','[data-narrow-overlay]'],
['child-tree-group-aside-preview-browser','[data-tree-split] > div',':has(> [data-tree-group] aside[data-preview-browser])','[data-tree-split]'],
]
const CLAUDE_HAS_MARK_ATTRIBUTES=['aria-expanded','aria-label','aria-live','class','cmdk-root','data-claude-audio-dictation','data-claude-audio-playback','data-claude-file-name','data-claude-grip','data-claude-mode','data-claude-model-paired','data-claude-preview-column','data-claude-side-column','data-claude-status-card','data-claude-task-section','data-chat-surface','data-closeable','data-narrow-overlay','data-narrow-overlay-tab','data-pane-hidden','data-panel-header','data-preview-browser','data-project-tree','data-radix-popper-content-wrapper','data-role','data-sidebar','data-slot','data-tool-group','data-tool-row','data-tool-summary','data-tour','data-tree-group','data-tree-split','data-tree-tab','data-vertical','data-window-top','data-zone-tabstrip','role','style','type']
const CLAUDE_HAS_MARK_STYLE_READERS='[data-tree-split] > div'
function installClaudeHasMarks({marks=CLAUDE_HAS_MARKS,attributes=CLAUDE_HAS_MARK_ATTRIBUTES,styleReaders=CLAUDE_HAS_MARK_STYLE_READERS,document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.documentElement||!win?.MutationObserver)return()=>{}
const sets=marks.map(()=>new Set())
const scoped=marks.map(([,candidates,,region])=>Boolean(region)&&!candidates.includes(',')&&candidates.startsWith(region+' '))
let disposed=false
const mark=(touched,added=[])=>{
if(disposed)return
const changed=new Set()
const hit=new Map(),found=new Map()
const within=(node,region)=>{
const r=node.closest(region),pair=r&&node.closest("[data-slot='aui_turn-pair']")
return Boolean(r)&&(!pair||pair.contains(r))
}
const inRegion=region=>{
if(!hit.has(region))hit.set(region,touched.some(node=>within(node,region))||added.some(node=>within(node,region)||node.querySelector(region)))
return hit.get(region)
}
const touchedNodes=new Set([...(touched||[]),...added])
marks.forEach(([,candidates,nativeCondition,region],row)=>{
if(touched&&region&&!inRegion(region)&&!touched.some(node=>sets[row].has(node)))return
const condition=localizedLabels(nativeCondition)
const next=new Set()
if(touched&&scoped[row]){
const scopes=new Set()
for(const node of touched){const scope=node.closest(region);if(scope)scopes.add(scope)}
for(const node of added){
const scope=node.closest(region)
if(scope)scopes.add(scope)
for(const inner of node.querySelectorAll(region))scopes.add(inner)
}
for(const node of sets[row]){
if(!node.isConnected||[...scopes].some(scope=>scope.contains(node)))continue
if(!touchedNodes.has(node))next.add(node)
else{try{if(node.matches(candidates)&&node.matches(condition))next.add(node)}catch{}}
}
for(const scope of scopes)for(const node of scope.querySelectorAll(candidates)){try{if(node.matches(condition))next.add(node)}catch{}}
}else{
let nodes=found.get(candidates)
if(!nodes){
nodes=[]
try{nodes=doc.querySelectorAll(candidates)}catch{}
found.set(candidates,nodes)
}
for(const node of nodes){try{if(node.matches(condition))next.add(node)}catch{}}
}
const old=sets[row]
for(const node of next)if(!old.has(node))changed.add(node)
for(const node of old)if(!next.has(node))changed.add(node)
sets[row]=next
})
for(const node of changed){
const value=marks.filter((_,row)=>sets[row].has(node)).map(([name])=>name).sort().join(' ')
if(!value)node.removeAttribute('data-claude-has')
else if(node.getAttribute('data-claude-has')!==value)node.setAttribute('data-claude-has',value)
}
}
const attributeSelectorPattern=/\[\s*([\w-]+)\s*(?:([~|^$*]?=)\s*(['"])((?:\\.|(?!\3).)*)\3\s*([is])?\s*)?\]/g
const classSelectorPattern=/\.((?:\\.|[\w-])+)/g
const unescapeCss=text=>text.replace(/\\(.)/g,'$1')
let tableReads=null
const tableSelectors=()=>{
const selectors=[]
for(const[,candidates,nativeCondition,region]of marks){
selectors.push(candidates,localizedLabels(nativeCondition))
if(region)selectors.push(region)
}
return selectors
}
const readTable=selectors=>{
const reads={signature:selectors.join('\n'),predicatesByAttribute:new Map(),classNames:new Set(),readsText:false,complete:true}
for(const selector of selectors){
if(/:empty|:blank/.test(selector))reads.readsText=true
const withoutAttributes=selector.replace(attributeSelectorPattern,(match,name,operator,quote,value,flag)=>{
if(flag)reads.complete=false
const predicates=reads.predicatesByAttribute.get(name)||[]
predicates.push({operator:operator||null,value:value===undefined?null:unescapeCss(value)})
reads.predicatesByAttribute.set(name,predicates)
return ' '
})
if(withoutAttributes.includes('['))reads.complete=false
for(const match of withoutAttributes.matchAll(classSelectorPattern))reads.classNames.add(unescapeCss(match[1]))
}
return reads
}
const currentTableReads=()=>{
const selectors=tableSelectors()
if(!tableReads||tableReads.signature!==selectors.join('\n'))tableReads=readTable(selectors)
return tableReads
}
const predicateHolds=(predicate,value)=>{
if(value===null)return false
if(predicate.operator===null)return true
const expected=predicate.value
if(predicate.operator==='=')return value===expected
if(predicate.operator==='|=')return value===expected||value.startsWith(expected+'-')
if(expected==='')return false
if(predicate.operator==='~=')return value.split(/\s+/).includes(expected)
if(predicate.operator==='^=')return value.startsWith(expected)
if(predicate.operator==='$=')return value.endsWith(expected)
return value.includes(expected)
}
const attributeChangeMatters=(reads,attributeName,oldValue,newValue)=>{
if(oldValue===newValue)return false
if(!reads.complete)return true
for(const predicate of reads.predicatesByAttribute.get(attributeName)||[]){
if(predicateHolds(predicate,oldValue)!==predicateHolds(predicate,newValue))return true
}
if(attributeName==='class'){
const oldClasses=(oldValue||'').split(/\s+/)
const newClasses=(newValue||'').split(/\s+/)
for(const className of reads.classNames){
if(oldClasses.includes(className)!==newClasses.includes(className))return true
}
}
return false
}
const changesElements=record=>{
for(const child of record.addedNodes)if(child.nodeType===1)return true
for(const child of record.removedNodes)if(child.nodeType===1)return true
return false
}
const observer=new win.MutationObserver(records=>{
const touched=new Set(),added=[]
const reads=currentTableReads()
for(const record of records){
const node=record.target.nodeType===1?record.target:record.target.parentElement
if(!node||node.closest('.xterm'))continue
if(record.type==='childList'&&node.closest("[contenteditable='true'], textarea"))continue
if(record.attributeName==='style'&&!node.matches(styleReaders))continue
if(record.type==='attributes'&&!attributeChangeMatters(reads,record.attributeName,record.oldValue,node.getAttribute(record.attributeName)))continue
if(record.type==='childList'&&!changesElements(record)&&!reads.readsText)continue
touched.add(node)
for(const child of record.addedNodes)if(child.nodeType===1)added.push(child)
}
if(touched.size)mark([...touched],added)
})
observer.observe(doc.documentElement,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:attributes})
mark()
return()=>{
disposed=true
observer.disconnect()
for(const set of sets)for(const node of set)node.removeAttribute('data-claude-has')
}
}
const CLAUDE_PANE_TOOLS=[
{id:'terminal',icon:'terminal',label:'Terminal',text:'pane-terminal',pane:'terminal',side:true,shown:"[data-tree-group='grp-terminal']:not([data-pane-host])",
native:"[data-slot='statusbar'] button:has(svg[class*='tabler-icon-terminal'])",chord:{key:'`',code:'Backquote',ctrlKey:true}},
{id:'review',icon:'diff',label:'Changes',text:'details-changes',action:'view.toggleReview',pane:'review',side:true,shown:"[data-tree-group='grp-review']:not([data-pane-host])"},
{id:'browser',icon:'globe',label:'Browser',text:'pane-browser',action:'view.showBrowser',shown:'aside[data-preview-browser]'},
{id:'files',icon:'folder',label:'Files',text:'files',action:'view.showFiles',closeAction:'view.toggleRightSidebar',pane:'files',side:true,shown:"[data-tree-group='grp-files']:not([data-pane-host])"},
{id:'sidechat',icon:'sidechat',label:'Side chat',text:'pane-sidechat',skin:true},
{id:'tasks',icon:'tasks',label:'Background tasks',text:'details-tasks',skin:true},
{id:'plan',icon:'plan',label:'Plan',text:'Plan',skin:true},
{id:'runs',icon:'runs',label:'Runs',text:'Runs',skin:true}
]
const CLAUDE_PANE_ICONS={
terminal:'<path d="M2.75 3.75 7 8l-4.25 4.25"/><path d="M8.5 12.25h4.75"/>',
diff:'<rect x="2.75" y="2.75" width="10.5" height="10.5" rx="1.5"/><path d="M8 4.75v3.5M6.25 6.5h3.5M6.25 10.75h3.5"/>',
globe:'<circle cx="8" cy="8" r="5.25"/><path d="M2.75 8h10.5"/><path d="M6.4 2.95c-1.15 3.3-1.15 6.8 0 10.1M9.6 2.95c1.15 3.3 1.15 6.8 0 10.1"/>',
'kebab-vertical':'<circle cx="8" cy="3.75" r="1.05" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1.05" fill="currentColor" stroke="none"/><circle cx="8" cy="12.25" r="1.05" fill="currentColor" stroke="none"/>',
details:'<path d="M6.25 4.25h7M6.25 8h7M6.25 11.75h7"/><circle cx="3.25" cy="4.25" r=".9" fill="currentColor" stroke="none"/><circle cx="3.25" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="3.25" cy="11.75" r=".9" fill="currentColor" stroke="none"/>',
panel:'<rect x="2.75" y="3.25" width="10.5" height="9.5" rx="1.5"/><path d="M9.75 3.25v9.5"/>',
add:'<path d="M8 3.25v9.5M3.25 8h9.5"/>',
'chevron-down':'<path d="M4.5 6.25 8 9.75l3.5-3.5"/>',
close:'<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
check:'<path d="M3.5 8.25 6.5 11.25 12.5 4.75"/>',
expand:'<path d="M9.5 2.75h3.75V6.5M13.25 2.75 9.25 6.75M6.5 13.25H2.75V9.5M2.75 13.25l4-4"/>',
collapse:'<path d="M13.25 2.75l-4 4M9.25 3.5v3.25h3.25M2.75 13.25l4-4M6.75 12.5V9.25H3.5"/>',
float:'<rect x="2.75" y="3.25" width="10.5" height="9.5" rx="1.5"/><rect x="8" y="8.25" width="3.75" height="3" rx=".75"/>',
folder:'<path d="M2.75 4.25c0-.55.45-1 1-1h2.6l1.3 1.5h4.6c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1h-8.5c-.55 0-1-.45-1-1z"/>',
routines:'<rect x="2.75" y="3.25" width="10.5" height="10" rx="1.5"/><path d="M2.75 6.25h10.5M5.5 2v2.5M10.5 2v2.5"/><path d="M8 8.25v2l1.25.75"/>',
sidechat:'<path d="M12.9 8.6A5.1 5.1 0 1 0 8.6 12.9"/><circle cx="11" cy="11" r="1.75"/><path d="m12.3 12.3 1.2 1.2"/>',
tasks:'<path d="M8 2.5 13.5 8 8 13.5 2.5 8z"/><path d="M6.5 6.5 8 8 6.5 9.5"/>',
plan:'<path d="M5.75 4.25h7.5M5.75 8h7.5M5.75 11.75h7.5"/><path d="M2.5 4.25 3.4 5.15 4.75 3.5M2.5 8l.9.9 1.35-1.65M2.5 11.75l.9.9 1.35-1.65"/>',
runs:'<circle cx="8" cy="8" r="5.25"/><path d="M8 5.25V8l2 1.25"/>'
}
const CLAUDE_PANE_SHORTCUTS={
review:{action:'view.toggleReview',defaults:['mod+g']},
browser:{action:'view.showBrowser',defaults:['mod+shift+l']},
files:{action:'view.showFiles',defaults:[]},
terminal:{action:'view.showTerminal',defaults:['ctrl+`']}
}
function claudeShortcutLabel(combo,mac=false){
if(!combo)return ''
const names={mod:mac?'⌘':'Ctrl',ctrl:mac?'⌃':'Ctrl',shift:mac?'⇧':'Shift',alt:mac?'⌥':'Alt',meta:mac?'⌘':'Win'}
const parts=combo.split('+').map(part=>names[part]||(part.length===1?part.toUpperCase():part.charAt(0).toUpperCase()+part.slice(1)))
return parts.join(mac?'':'+')
}
function claudePaneShortcut(win,toolId){
const entry=CLAUDE_PANE_SHORTCUTS[toolId]
if(!entry)return ''
let combos=entry.defaults
try{
const stored=JSON.parse(win.localStorage?.getItem('hermes.desktop.keybinds')||'{}')||{}
if(Array.isArray(stored[entry.action]))combos=stored[entry.action]
}catch{}
return claudeShortcutLabel(combos.find(combo=>typeof combo==='string'&&combo),/Mac/i.test(win.navigator?.platform||''))
}
const CLAUDE_TERMINAL_ICONS={
add:'<path d="M8 3.25v9.5M3.25 8h9.5"/>',
folder:'<path d="M2.75 4.25c0-.55.45-1 1-1h2.6l1.3 1.5h4.6c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1h-8.5c-.55 0-1-.45-1-1z"/>',
expand:'<path d="M9.5 2.75h3.75V6.5M13.25 2.75 9.25 6.75M6.5 13.25H2.75V9.5M2.75 13.25l4-4"/>',
collapse:'<path d="M13.25 2.75l-4 4M9.25 3.5v3.25h3.25M2.75 13.25l4-4M6.75 12.5V9.25H3.5"/>',
tree:'<path d="M6.25 4.5h6.5M6.25 8h6.5M6.25 11.5h6.5"/><circle cx="3.5" cy="4.5" r=".9" fill="currentColor" stroke="none"/><circle cx="3.5" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="3.5" cy="11.5" r=".9" fill="currentColor" stroke="none"/>',
close:'<path d="M4 4l8 8M12 4l-8 8"/>',
logs:'<rect x="2.75" y="3.25" width="10.5" height="9.5" rx="1.5"/><path d="M2.75 8h10.5M10.25 5.6h.75M10.25 10.4h.75"/>',
search:'<circle cx="7" cy="7" r="4.25"/><path d="M10.25 10.25 13.25 13.25"/>',
more:'<circle cx="8" cy="3.75" r=".95" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r=".95" fill="currentColor" stroke="none"/><circle cx="8" cy="12.25" r=".95" fill="currentColor" stroke="none"/>'
}
const CLAUDE_BROWSER_TAB_LIMIT=9
function claudeGlyph(doc,markup){
const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg')
svg.setAttribute('viewBox','0 0 16 16')
svg.setAttribute('fill','none')
svg.setAttribute('stroke','currentColor')
svg.setAttribute('stroke-width','1.25')
svg.setAttribute('stroke-linecap','round')
svg.setAttribute('stroke-linejoin','round')
svg.setAttribute('aria-hidden','true')
svg.innerHTML=markup
return svg
}
function setAttributeIfChanged(node,name,value){
if(node.getAttribute(name)!==value)node.setAttribute(name,value)
}
function watchBodyOutsideRegions(win,doc,ignoredRegions,onChange,options={childList:true,subtree:true}){
const observer=new win.MutationObserver(records=>{
const changedOutsideIgnoredRegions=records.some(record=>{
const node=record.target.nodeType===1?record.target:record.target.parentElement
return!node?.closest(ignoredRegions)
})
if(changedOutsideIgnoredRegions)onChange()
})
observer.observe(doc.body,options)
return observer
}
function nextAnimationFrame(win){
return new Promise(resolve=>win.requestAnimationFrame(()=>resolve()))
}
function canonicalPath(path){
return String(path||'').replace(/\\/g,'/').replace(/^\/(?=[A-Za-z]:\/)/,'')
}
function installClaudeTerminalHeader({host:api=typeof host==='undefined'?null:host,document:doc=globalThis.document,window:win=globalThis.window}={}){
const root=doc.documentElement
const EXPANDED='data-claude-expanded'
const PREVIEW_CONSOLE_BUTTON="button:is([aria-label='Show preview console'], [aria-label='Hide preview console'])"
let frame=0,disposed=false,tabLimitTip=null,tabsResize=null,tabsWidthChanged=true
const glyph=name=>claudeGlyph(doc,CLAUDE_TERMINAL_ICONS[name])
const button=(name,label,onClick)=>{
const element=doc.createElement('button')
element.type='button'
element.dataset.claudeTerminalAction=name
element.setAttribute('aria-label',label)
element.title=label
element.append(glyph(name))
element.addEventListener('pointerdown',event=>event.stopPropagation())
element.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();onClick(element)})
return element
}
const list=()=>doc.querySelector(localizedLabels("ul[aria-label='Terminals']"))
const terminals=()=>[...(list()?.querySelectorAll("li > button[role='tab']")||[])]
const expanded=()=>root.getAttribute(EXPANDED)||''
const setExpanded=target=>{
if(target)root.setAttribute(EXPANDED,target)
else root.removeAttribute(EXPANDED)
for(const toggle of doc.querySelectorAll("[data-claude-terminal-action='expand']")){
const on=toggle.dataset.claudeExpandTarget===target
const name={files:'Files',browser:'browser'}[toggle.dataset.claudeExpandTarget]||'terminal'
if(toggle.getAttribute('aria-pressed')!==(on?'true':'false')||!toggle.firstChild)toggle.replaceChildren(glyph(on?'collapse':'expand'))
setAttributeIfChanged(toggle,'aria-label',skinText((on?'Restore ':'Expand ')+name))
setAttributeIfChanged(toggle,'title',toggle.getAttribute('aria-label'))
setAttributeIfChanged(toggle,'aria-pressed',on?'true':'false')
}
}
const expandButton=(target,label)=>{
const toggle=button('expand',label,()=>setExpanded(expanded()===target?'':target))
toggle.dataset.claudeExpandTarget=target
return toggle
}
const FILES_VIEW='data-claude-files-view'
const syncTreeButtons=()=>{
const view=root.getAttribute(FILES_VIEW)
const treeShown=view!=='file'&&view!=='empty'
for(const toggle of doc.querySelectorAll("[data-claude-terminal-action='tree']")){
setAttributeIfChanged(toggle,'aria-pressed',treeShown?'true':'false')
setAttributeIfChanged(toggle,'aria-label',treeShown?'Hide file tree':'Show file tree')
setAttributeIfChanged(toggle,'title',toggle.getAttribute('aria-label'))
}
}
const treeButton=()=>button('tree','Hide file tree',()=>root.dispatchEvent(new win.CustomEvent('claude-tree-toggle')))
const searchButton=()=>button('search',skinText('Filter files'),()=>root.dispatchEvent(new win.CustomEvent('claude-tree-search')))
const moreButton=()=>{const more=button('more','More options',element=>root.dispatchEvent(new win.CustomEvent('claude-files-menu',{detail:element})));more.setAttribute('aria-haspopup','menu');more.setAttribute('aria-expanded','false');return more}
const closeFiles=()=>{
if(expanded()==='files')setExpanded('')
doc.querySelector("[data-claude-pane-tool='folder']")?.click()
}
const closeTerminal=target=>{
for(const type of['pointerdown','pointerup'])target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,button:1,buttons:type==='pointerdown'?4:0,pointerType:'mouse'}))
}
const syncTabs=(strip,tablist)=>{
const items=terminals()
let tabs=strip.querySelector("[data-claude-terminal-header='tabs']")
if(items.length<2){
tabs?.remove()
delete strip.dataset.claudeTerminalTabs
return null
}
strip.dataset.claudeTerminalTabs='true'
if(!tabs){
tabs=doc.createElement('span')
tabs.dataset.claudeTerminalHeader='tabs'
tabs.setAttribute('role','tablist')
tabs.setAttribute('aria-label','Terminals')
}
const signature=items.map(item=>item.getAttribute('aria-selected')).join(',')
const rebuilt=tabs.dataset.signature!==signature
if(rebuilt){
tabs.dataset.signature=signature
const focused=[...tabs.children].indexOf(doc.activeElement)
tabs.replaceChildren(...items.map((item,index)=>{
const tab=doc.createElement('span')
tab.dataset.claudeTerminalTab=String(index+1)
tab.setAttribute('role','tab')
const selected=item.getAttribute('aria-selected')==='true'
tab.setAttribute('aria-selected',selected?'true':'false')
tab.tabIndex=selected?0:-1
const label=doc.createElement('span')
label.textContent='Terminal '+(index+1)
const close=button('close','Close terminal',()=>closeTerminal(item))
close.dataset.claudeTerminalAction='close-tab'
close.tabIndex=-1
tab.append(label,close)
tab.addEventListener('pointerdown',event=>event.stopPropagation())
tab.addEventListener('click',()=>item.click())
tab.addEventListener('auxclick',event=>{if(event.button===1){event.preventDefault();closeTerminal(item)}})
tab.addEventListener('contextmenu',event=>{
event.preventDefault()
event.stopPropagation()
item.dispatchEvent(new win.MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,buttons:2,clientX:event.clientX,clientY:event.clientY,screenX:event.screenX,screenY:event.screenY}))
})
tab.addEventListener('keydown',event=>{
const all=[...tabs.querySelectorAll('[data-claude-terminal-tab]')]
const at=all.indexOf(tab)
const step={ArrowLeft:-1,ArrowRight:1}[event.key]
if(!['Enter',' ','Delete','Backspace','Home','End'].includes(event.key)&&!step)return
event.preventDefault()
event.stopPropagation()
if(event.key==='Enter'||event.key===' ')item.click()
else if(event.key==='Delete'||event.key==='Backspace')closeTerminal(item)
else{
const next=all[step?(at+step+all.length)%all.length:event.key==='Home'?0:all.length-1]
for(const other of all)other.tabIndex=other===next?0:-1
next?.focus()
}
})
return tab
}))
if(focused>=0)tabs.children[Math.min(focused,tabs.children.length-1)]?.focus()
}
if(tablist.nextElementSibling!==tabs)tablist.after(tabs)
if(rebuilt||tabsWidthChanged){
tabsWidthChanged=false
tabs.removeAttribute('data-claude-compact')
const labelCut=[...tabs.querySelectorAll("[data-claude-terminal-tab][aria-selected='false'] > span")].some(label=>label.scrollWidth>label.clientWidth+0.5)
if(labelCut)tabs.setAttribute('data-claude-compact','')
}
if(tabsResize&&!tabs.dataset.claudeObserved){tabs.dataset.claudeObserved='true';tabsResize.observe(tabs)}
return tabs
}
const place=()=>{
frame=0
if(disposed)return
for(const strip of doc.querySelectorAll('[data-zone-tabstrip]')){
const isTerminal=Boolean(strip.querySelector("[data-tree-tab='terminal'][role='tab']"))
const added=strip.querySelectorAll("[data-claude-terminal-header]:not([data-claude-terminal-header='browser-actions']):not([data-claude-terminal-header='plugin-actions'])")
if(!isTerminal){added.forEach(node=>node.remove());continue}
const tablist=strip.querySelector("[role='tablist']")
if(!tablist)continue
let add=strip.querySelector("[data-claude-terminal-header='add']")
if(!add){
add=button('add','New terminal',()=>list()?.querySelector(localizedLabels("button[aria-label='New terminal']"))?.click())
add.dataset.claudeTerminalHeader='add'
}
const tabs=syncTabs(strip,tablist)
const before=tabs||tablist
if(before.nextElementSibling!==add)before.after(add)
let actions=strip.querySelector("[data-claude-terminal-header='actions']")
if(!actions){
actions=doc.createElement('span')
actions.dataset.claudeTerminalHeader='actions'
const more=button('more','Terminal options',element=>root.dispatchEvent(new win.CustomEvent('claude-terminal-menu',{detail:element})))
more.setAttribute('aria-haspopup','menu')
more.setAttribute('aria-expanded','false')
actions.append(
more,
expandButton('terminal','Expand terminal'),
button('close','Close pane',()=>{
strip.querySelector(localizedLabels("button[aria-label='Hide']"))?.click()
if(expanded()==='terminal')setExpanded('')
})
)
setExpanded(expanded())
}
if(strip.lastElementChild!==actions)strip.append(actions)
}
for(const strip of doc.querySelectorAll('[data-zone-tabstrip][data-claude-plugin-zone]')){
let actions=strip.querySelector(":scope > [data-claude-terminal-header='plugin-actions']")
if(!actions){
const title=strip.querySelector("[role='tab'] span.truncate")?.textContent.trim()||'panel'
actions=doc.createElement('span')
actions.dataset.claudeTerminalHeader='plugin-actions'
actions.append(button('close','Close '+title,()=>strip.querySelector(localizedLabels("button[aria-label='Minimize']"))?.click()))
}
if(actions.parentElement!==strip)strip.append(actions)
const head=strip.closest('[data-panel-header]')
if(head&&!head.hasAttribute('data-claude-plugin-head'))head.setAttribute('data-claude-plugin-head','')
}
for(const actions of doc.querySelectorAll("[data-claude-terminal-header='plugin-actions']"))if(!actions.parentElement?.hasAttribute('data-claude-plugin-zone'))actions.remove()
for(const head of doc.querySelectorAll('[data-claude-plugin-head]'))if(!head.querySelector('[data-zone-tabstrip][data-claude-plugin-zone]'))head.removeAttribute('data-claude-plugin-head')
repairMisplaced()
repairMisplacedFiles()
guardClosed()
for(const strip of doc.querySelectorAll('[data-zone-tabstrip]')){
const asideOf=tab=>doc.querySelector('aside[data-preview-browser="'+win.CSS.escape((tab.getAttribute('data-tree-tab')||'').slice('preview-tile:'.length))+'"]')
const active=strip.querySelector("[role='tab'][aria-selected='true'][data-tree-tab^='preview-tile:url:']")
const aside=active&&asideOf(active)
let actions=strip.querySelector("[data-claude-terminal-header='browser-actions']")||aside?.querySelector("[data-claude-terminal-header='browser-actions']")
if(!aside){
actions?.remove()
if(strip.hasAttribute('data-claude-browser-strip'))strip.removeAttribute('data-claude-browser-strip')
continue
}
setAttributeIfChanged(strip,'data-claude-browser-strip','')
for(const tab of strip.querySelectorAll("[role='tab'][data-tree-tab^='preview-tile:url:']")){
const address=asideOf(tab)?.querySelector(localizedLabels("input[aria-label='Address']"))?.value||''
const blank=!address||address==='about:blank'
if(tab.hasAttribute('data-claude-blank')!==blank)tab.toggleAttribute('data-claude-blank',blank)
}
const newTab=strip.querySelector(localizedLabels("button[aria-label='New tab']"))
const full=strip.querySelectorAll("[role='tab'][data-tree-tab^='preview-tile:url:']").length>=CLAUDE_BROWSER_TAB_LIMIT
if(newTab&&newTab.hasAttribute('data-claude-tab-limit')!==full)newTab.toggleAttribute('data-claude-tab-limit',full)
if(!full&&tabLimitTip&&!tabLimitTip.hidden)tabLimitTip.hidden=true
const consoleButton=aside.querySelector(localizedLabels(PREVIEW_CONSOLE_BUTTON))
if(!actions){
actions=doc.createElement('span')
actions.dataset.claudeTerminalHeader='browser-actions'
const logs=button('logs','Show console',()=>{
const native=[...doc.querySelectorAll(localizedLabels('aside[data-preview-browser] '+PREVIEW_CONSOLE_BUTTON))].find(node=>node.closest('aside').checkVisibility({visibilityProperty:true}))
native?.click()
schedule()
})
logs.dataset.claudeBrowserLogs=''
const more=button('more','Browser options',element=>root.dispatchEvent(new win.CustomEvent('claude-browser-menu',{detail:element})))
more.setAttribute('aria-haspopup','menu')
more.setAttribute('aria-expanded','false')
actions.append(logs,more,expandButton('browser',skinText('Expand browser')),button('close','Close browser',()=>{
setKeptClosed(true)
guarding=true
if(expanded()==='browser')setExpanded('')
closeCard(actions.closest('[data-zone-tabstrip]')||strip)
}))
setExpanded(expanded())
}
const logs=actions.querySelector('[data-claude-browser-logs]')
const logsOn=consoleButton?.getAttribute('aria-pressed')==='true'
setAttributeIfChanged(logs,'aria-pressed',logsOn?'true':'false')
setAttributeIfChanged(logs,'aria-label',logsOn?'Hide console':'Show console')
setAttributeIfChanged(logs,'title',logs.getAttribute('aria-label'))
const annotate=aside.querySelector(localizedLabels("button[aria-label='Annotate']"))
if(annotate?annotate.nextElementSibling!==actions:actions.parentElement!==strip)annotate?annotate.after(actions):strip.append(actions)
}
for(const aside of doc.querySelectorAll('aside[data-preview-browser]')){
const input=aside.querySelector(localizedLabels("input[aria-label='Address']"))
const typeUrl=skinText('browser-type-url')
if(input&&input.placeholder!==typeUrl){
if(!('claudeNativePlaceholder' in input.dataset))input.dataset.claudeNativePlaceholder=input.placeholder
input.placeholder=typeUrl
}
const empty=aside.querySelector('i.codicon-globe')?.parentElement
if(empty&&!empty.hasAttribute('data-claude-browser-empty'))empty.setAttribute('data-claude-browser-empty','')
}
const filesHeader=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host]) [class*='group/project-header']")
if(filesHeader){
setAttributeIfChanged(filesHeader,'data-claude-files-header','true')
let actions=filesHeader.querySelector("[data-claude-terminal-header='files-actions']")
if(!actions){
actions=doc.createElement('span')
actions.dataset.claudeTerminalHeader='files-actions'
actions.append(searchButton(),treeButton(),moreButton(),expandButton('files','Expand Files'),button('close','Close Files',closeFiles))
setExpanded(expanded())
syncTreeButtons()
}
if(filesHeader.lastElementChild!==actions)filesHeader.append(actions)
}
for(const tab of doc.querySelectorAll("[data-tree-group]:not([data-pane-host]) [role='tab'][aria-selected='true'][data-tree-tab^='preview-tile:file:']")){
const zone=tab.closest('[data-tree-group]')
let name=''
try{name=decodeURIComponent((tab.getAttribute('data-tree-tab')||'').replace(/#\d+$/,'').split('/').pop()||'')}catch{name=''}
for(const bar of zone.querySelectorAll("div[class~='h-7'][class~='justify-end'][class~='border-b']")){
if(bar.dataset.claudeFileName!==name)bar.dataset.claudeFileName=name
for(const mode of bar.querySelectorAll(':scope > button:not([data-claude-edit-done])')){
const text=mode.textContent.trim()
const isMode=(english,key)=>hermesTexts(english,key).some(word=>word.toLowerCase()===text.toLowerCase())
const kind=isMode('Source','preview.source')||/source/i.test(text)?'source'
:isMode('Preview','preview.renderedPreview')||/render|preview/i.test(text)?'rendered':'diff'
if(mode.dataset.claudeMode!==kind)mode.dataset.claudeMode=kind
const title=kind==='source'?skinText('View source'):kind==='rendered'?skinText('Preview'):text
if(!('claudeNativeTitle' in mode.dataset))mode.dataset.claudeNativeTitle=mode.getAttribute('title')||''
if(mode.title!==title)mode.title=title
}
}
}
const projectTree=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host]) [data-project-tree]")
if(projectTree&&projectTree.nextElementSibling?.hasAttribute('data-claude-files-empty')!==true){
doc.querySelectorAll('[data-claude-files-empty]').forEach(node=>node.remove())
const empty=doc.createElement('div')
empty.setAttribute('data-claude-files-empty','')
const icon=doc.createElementNS('http://www.w3.org/2000/svg','svg')
icon.setAttribute('viewBox','0 0 16 16')
icon.setAttribute('fill','none')
icon.setAttribute('stroke','currentColor')
icon.setAttribute('stroke-width','1.1')
icon.setAttribute('stroke-linejoin','round')
icon.setAttribute('aria-hidden','true')
icon.innerHTML=CLAUDE_TERMINAL_ICONS.folder
const title=doc.createElement('strong')
title.textContent='Open files appear here'
const hint=doc.createElement('span')
hint.textContent='Click a file path in the conversation to open it.'
const splitHint=doc.createElement('span')
splitHint.setAttribute('data-claude-files-empty-split','')
splitHint.textContent='Pick a file in the tree, or click a file path in the conversation.'
empty.append(icon,title,hint,splitHint)
projectTree.after(empty)
}
const fileStrip=(root.hasAttribute('data-claude-file-joined')||root.hasAttribute('data-claude-file-over'))&&doc.querySelector('[data-claude-preview-column] [data-zone-tabstrip]')
for(const node of doc.querySelectorAll("[data-claude-file-actions]"))if(node.parentElement!==fileStrip)node.remove()
if(fileStrip){
let actions=fileStrip.querySelector("[data-claude-file-actions]")
if(!actions){
actions=doc.createElement('span')
actions.dataset.claudeFileActions='true'
actions.append(searchButton(),treeButton(),moreButton(),expandButton('files','Expand Files'),button('close','Close Files',closeFiles))
setExpanded(expanded())
syncTreeButtons()
}
if(fileStrip.lastElementChild!==actions)fileStrip.append(actions)
}
syncTreeButtons()
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const browserShown=()=>[...doc.querySelectorAll('aside[data-preview-browser]')].some(node=>node.checkVisibility({visibilityProperty:true}))
const KEPT_CLOSED='claude-skin:browser-kept-closed'
let keptClosed=false,allowUntil=0,guarding=false,passClose=false,keyUntil=0,wasShown=null
let switchUntil=0
const bootUntil=Date.now()+5000
keptClosed=readSkinStoredText(win,KEPT_CLOSED)==='1'
const setKeptClosed=on=>{
keptClosed=on
if(on)allowUntil=0
writeSkinStoredText(win,KEPT_CLOSED,on?'1':null)
}
const SUPPRESSED='data-claude-browser-suppressed'
const allowOpen=()=>{allowUntil=Date.now()+5000;setKeptClosed(false);doc.documentElement.removeAttribute(SUPPRESSED)}
const shownStrip=()=>{
const aside=[...doc.querySelectorAll('aside[data-preview-browser]')].find(node=>node.checkVisibility({visibilityProperty:true}))
const zone=aside?.closest('[data-tree-group]')?.getAttribute('data-tree-group')
return zone?doc.querySelector('[data-zone-tabstrip="'+win.CSS.escape(zone)+'"]'):null
}
const closeCard=strip=>{
guarding=true
doc.documentElement.setAttribute(SUPPRESSED,'')
let rounds=0
const step=()=>{
const tabs=strip?.isConnected?[...strip.querySelectorAll("[role='tab'][data-tree-tab^='preview-tile:url:']")]:[]
if(disposed||!tabs.length||++rounds>CLAUDE_BROWSER_TAB_LIMIT+3){
guarding=false;doc.documentElement.removeAttribute(SUPPRESSED);wasShown=browserShown();return
}
const tab=tabs.find(node=>node.getAttribute('aria-selected')!=='true')||tabs[0]
passClose=true
try{tab.querySelector(localizedLabels("button[aria-label='Close']"))?.click()}finally{passClose=false}
win.setTimeout(step,200)
}
step()
}
const shutBrowser=()=>{const strip=shownStrip();if(strip)closeCard(strip)}
let switchWatch=0
const onSessionSwitch=()=>{
switchUntil=Date.now()+3000
if(!keptClosed||Date.now()<allowUntil)return
doc.documentElement.setAttribute(SUPPRESSED,'')
win.clearTimeout(switchWatch)
let polls=0
const look=()=>{
if(disposed)return
const front=doc.querySelector("[data-zone-tabstrip] [role='tab'][data-tree-tab^='preview-tile:url:'][aria-selected='true']")
if(front&&keptClosed){closeCard(front.closest('[data-zone-tabstrip]'));return}
if(++polls<12){switchWatch=win.setTimeout(look,100);return}
doc.documentElement.removeAttribute(SUPPRESSED)
}
switchWatch=win.setTimeout(look,100)
}
win.addEventListener('hashchange',onSessionSwitch)
let offSessionWatch=null
try{const atom=api?.state?.focusedStoredSessionId;if(typeof atom?.listen==='function')offSessionWatch=atom.listen(()=>onSessionSwitch())}catch{offSessionWatch=null}
const onRowPress=event=>{if(event.isTrusted&&event.target?.closest?.("[data-slot='sidebar'] [data-slot='row-button'], [data-slot='sidebar'] [data-slot='context-menu-trigger']"))onSessionSwitch()}
doc.addEventListener('pointerdown',onRowPress,true)
const guardClosed=()=>{
const shown=browserShown(),changed=wasShown!==null&&shown!==wasShown
const now=Date.now(),restoring=wasShown===null||now<switchUntil||now<bootUntil
wasShown=shown
if(changed&&!guarding&&now<keyUntil&&now>=switchUntil){if(shown)allowOpen();else setKeptClosed(true);return}
if(!keptClosed||guarding||now<=allowUntil||!shown)return
if(restoring)shutBrowser()
else if(changed)allowOpen()
}
const onGlobeClose=event=>{
if(!event.isTrusted||!event.target?.closest?.("[data-claude-pane-tool='globe']")||!browserShown())return
event.preventDefault()
event.stopImmediatePropagation()
setKeptClosed(true)
if(expanded()==='browser')setExpanded('')
closeCard(shownStrip())
}
const onIntent=event=>{
if(!event.isTrusted)return
const target=event.target
if(target?.closest?.("[data-claude-pane-tool='globe']")){if(browserShown())setKeptClosed(true);else allowOpen();return}
if(target?.closest?.('a[href]'))allowOpen()
}
const onKeyIntent=event=>{
if(!event.isTrusted||!(event.ctrlKey||event.metaKey||event.altKey)||/^(Control|Meta|Alt|Shift)$/.test(event.key))return
keyUntil=Date.now()+1500
win.setTimeout(guardClosed,120)
win.setTimeout(guardClosed,400)
}
const offPreviewOpen=typeof api?.onEvent==='function'?api.onEvent('preview.open',allowOpen):null
const MAIN_PREVIEWS="[data-tree-group='grp-main']:not([data-pane-host]) > [data-panel-header] [role='tab'][data-tree-tab^='preview-tile:']"
const docked=new Set()
let pressed={id:'',down:false,at:0}
const onTabPress=event=>{
if(!event.isTrusted)return
if(event.type!=='pointerdown'){if(pressed.down)pressed={...pressed,down:false,at:Date.now()};return}
const strip=event.target?.closest?.('[data-zone-tabstrip]')
const tab=strip&&(event.target.closest("[role='tab']")||strip.querySelector("[role='tab'][aria-selected='true']"))
pressed={id:tab?.getAttribute('data-tree-tab')||'',down:true,at:Date.now()}
}
const userDocked=()=>{
const inMain=[...doc.querySelectorAll(MAIN_PREVIEWS)].map(tab=>tab.getAttribute('data-tree-tab'))
for(const id of docked)if(!inMain.includes(id)&&doc.querySelector("[data-tree-group]:not([data-tree-group='grp-main']) [role='tab'][data-tree-tab='"+win.CSS.escape(id)+"']"))docked.delete(id)
if(pressed.id&&inMain.includes(pressed.id)&&(pressed.down||Date.now()-pressed.at<1500))docked.add(pressed.id)
return inMain.some(id=>docked.has(id))
}
let repairs=[]
const repairMisplaced=()=>{
const tab=doc.querySelector("[data-tree-group='grp-main']:not([data-pane-host]) > [data-panel-header] [role='tab'][data-tree-tab^='preview-tile:url:']")
if(!tab||userDocked())return
const now=Date.now()
repairs=repairs.filter(time=>now-time<15000)
if(repairs.length>=3)return
repairs.push(now)
const id=(tab.getAttribute('data-tree-tab')||'').slice('preview-tile:'.length)
const webview=doc.querySelector('aside[data-preview-browser="'+win.CSS.escape(id)+'"] webview')
let url=''
try{url=webview?.getURL()||''}catch{url=''}
tab.querySelector(localizedLabels("button[aria-label='Close']"))?.click()
win.setTimeout(()=>{
if(disposed||browserShown())return
doc.querySelector("[data-claude-pane-tool='globe']")?.click()
if(!url||url==='about:blank')return
let tries=0
const go=()=>{
if(disposed)return
const input=[...doc.querySelectorAll(localizedLabels("aside[data-preview-browser] input[aria-label='Address']"))].find(node=>node.closest('aside').checkVisibility({visibilityProperty:true}))
if(!input){if(++tries<20)win.setTimeout(go,100);return}
Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value').set.call(input,url)
input.dispatchEvent(new win.Event('input',{bubbles:true}))
input.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}))
input.blur()
}
win.setTimeout(go,200)
},250)
}
let fileRepairs=[]
const repairMisplacedFiles=()=>{
const tabs=[...doc.querySelectorAll("[data-tree-group='grp-main']:not([data-pane-host]) > [data-panel-header] [role='tab'][data-tree-tab^='preview-tile:file:']")]
if(!tabs.length||userDocked())return
if(tabs.some(tab=>tab.closest('[data-tree-group]')?.querySelector("[data-claude-edit='save']:not(:disabled)")))return
const now=Date.now()
fileRepairs=fileRepairs.filter(time=>now-time<15000)
if(fileRepairs.length>=12)return
fileRepairs.push(now)
const pathOf=tab=>{
const id=(tab.getAttribute('data-tree-tab')||'').replace(/#\d+$/,'')
const at=id.indexOf('file://')
if(at<0)return ''
try{return canonicalPath(decodeURIComponent(id.slice(at+'file://'.length)))}catch{return ''}
}
const reopen=pathOf(tabs.find(tab=>tab.getAttribute('aria-selected')==='true')||tabs[0])
for(const tab of tabs)tab.querySelector(localizedLabels("button[aria-label='Close']"))?.click()
if(!reopen)return
win.setTimeout(()=>{
if(disposed)return
const row=[...doc.querySelectorAll("[data-tree-group='grp-files'] [role='treeitem']")].find(node=>canonicalPath(node.querySelector('[title]')?.title)===reopen&&node.checkVisibility())
if(row){row.click();return}
const element=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host]) [data-project-tree]")
const key=element&&Object.keys(element).find(name=>name.startsWith('__reactFiber$'))
for(let fiber=key?element[key]:null,depth=0;fiber&&depth<8;fiber=fiber.return,depth++){
const open=fiber.memoizedProps?.onPreviewFile
if(typeof open==='function'){open(reopen);return}
}
},300)
}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [data-tree-group='grp-sessions'] *, [contenteditable='true'], textarea",schedule,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','aria-pressed','value']})
observer.observe(root,{attributes:true,attributeFilter:['data-claude-file-joined','data-claude-file-over',FILES_VIEW]})
const onTabsResize=()=>{
tabsWidthChanged=true
schedule()
}
tabsResize=typeof win.ResizeObserver==='function'?new win.ResizeObserver(onTabsResize):null
const onAddress=event=>{if(event.target?.matches?.(localizedLabels("aside[data-preview-browser] input[aria-label='Address']")))schedule()}
doc.addEventListener('input',onAddress,true)
doc.addEventListener('focusout',onAddress,true)
const onPaneTool=event=>{if(expanded()&&event.target?.closest?.("[data-claude-pane-tool]:not([data-claude-pane-tool='expand'], [data-claude-pane-tool='add'], [data-claude-pane-tool='tabs'])"))setExpanded('')}
doc.addEventListener('click',onPaneTool,true)
const limited=event=>event.target?.closest?.('button[data-claude-tab-limit]')
const onLimitPress=event=>{if(limited(event)){event.preventDefault();event.stopImmediatePropagation()}}
const onLimitOver=event=>{
const button=limited(event)
if(!button){if(tabLimitTip&&!tabLimitTip.hidden)tabLimitTip.hidden=true;return}
if(!tabLimitTip){
tabLimitTip=doc.createElement('div')
tabLimitTip.setAttribute('data-claude-tab-limit-tip','')
tabLimitTip.setAttribute('role','tooltip')
tabLimitTip.textContent='Tab limit reached. Close a tab to open a new one.'
doc.body.append(tabLimitTip)
}
const box=button.getBoundingClientRect()
tabLimitTip.hidden=false
const width=tabLimitTip.offsetWidth
tabLimitTip.style.left=Math.max(8,Math.min(win.innerWidth-width-8,box.left+box.width / 2-width / 2))+'px'
tabLimitTip.style.top=(box.bottom+6)+'px'
}
for(const type of['pointerdown','mousedown','click'])doc.addEventListener(type,onLimitPress,true)
const lastTabClose=event=>{
if(passClose||doc.documentElement.hasAttribute('data-claude-pass-close'))return
const middle=event.button===1
const tab=middle
?event.target?.closest?.("[data-claude-browser-strip] [role='tab'][data-tree-tab^='preview-tile:url:']")
:event.target?.closest?.(localizedLabels("[data-claude-browser-strip] [role='tab'][data-tree-tab^='preview-tile:url:'] button[aria-label='Close']"))?.closest("[role='tab']")
const strip=tab?.closest('[data-claude-browser-strip]')
const tabs=strip?.querySelectorAll("[role='tab']")
if(!strip||tabs.length!==1)return
let stored='unknown'
try{const atom=api?.state?.focusedStoredSessionId;if(atom?.get)stored=atom.get()??null}catch{stored='unknown'}
if(stored===null||tab.hasAttribute('data-claude-blank')){
if(event.type===(middle?'auxclick':'click')){
doc.documentElement.setAttribute('data-claude-empty-after-close','')
win.setTimeout(()=>doc.documentElement.removeAttribute('data-claude-empty-after-close'),2000)
}
return
}
event.preventDefault()
event.stopImmediatePropagation()
if(event.type!==(middle?'auxclick':'click'))return
const aside=doc.querySelector('aside[data-preview-browser="'+win.CSS.escape((tab.getAttribute('data-tree-tab')||'').slice('preview-tile:'.length))+'"]')
const input=aside?.querySelector(localizedLabels("input[aria-label='Address']"))
const webview=aside?.querySelector('webview')
if(!input)return
Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value').set.call(input,'about:blank')
input.dispatchEvent(new win.Event('input',{bubbles:true}))
input.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}))
input.blur()
let tries=0
const forget=()=>{
if(disposed||!webview?.isConnected)return
let url=''
try{url=webview.getURL()}catch{url=''}
if(url==='about:blank'){try{webview.clearHistory();webview.reload()}catch{}schedule();return}
if(++tries<40)win.setTimeout(forget,50)
}
win.setTimeout(forget,50)
}
for(const type of['pointerdown','pointerup','mousedown','mouseup','click','auxclick'])doc.addEventListener(type,lastTabClose,true)
doc.addEventListener('pointerover',onLimitOver,true)
doc.addEventListener('pointerdown',onIntent,true)
for(const type of['pointerdown','pointerup','pointercancel'])doc.addEventListener(type,onTabPress,true)
doc.addEventListener('click',onGlobeClose,true)
doc.addEventListener('keydown',onKeyIntent,true)
place()
return()=>{
disposed=true
observer.disconnect()
tabsResize?.disconnect()
doc.removeEventListener('click',onPaneTool,true)
for(const type of['pointerdown','mousedown','click'])doc.removeEventListener(type,onLimitPress,true)
for(const type of['pointerdown','pointerup','mousedown','mouseup','click','auxclick'])doc.removeEventListener(type,lastTabClose,true)
doc.removeEventListener('pointerover',onLimitOver,true)
doc.removeEventListener('pointerdown',onIntent,true)
for(const type of['pointerdown','pointerup','pointercancel'])doc.removeEventListener(type,onTabPress,true)
doc.removeEventListener('click',onGlobeClose,true)
win.removeEventListener('hashchange',onSessionSwitch)
if(typeof offSessionWatch==='function')offSessionWatch()
doc.removeEventListener('pointerdown',onRowPress,true)
win.clearTimeout(switchWatch)
doc.documentElement.removeAttribute(SUPPRESSED)
doc.removeEventListener('keydown',onKeyIntent,true)
if(typeof offPreviewOpen==='function')offPreviewOpen()
tabLimitTip?.remove()
doc.querySelectorAll('[data-claude-tab-limit]').forEach(node=>node.removeAttribute('data-claude-tab-limit'))
doc.removeEventListener('input',onAddress,true)
doc.removeEventListener('focusout',onAddress,true)
doc.querySelectorAll('[data-claude-browser-strip]').forEach(node=>node.removeAttribute('data-claude-browser-strip'))
doc.querySelectorAll('[data-claude-plugin-head]').forEach(node=>node.removeAttribute('data-claude-plugin-head'))
doc.querySelectorAll("[data-claude-terminal-header='plugin-actions']").forEach(node=>node.remove())
doc.querySelectorAll('[data-claude-blank]').forEach(node=>node.removeAttribute('data-claude-blank'))
doc.querySelectorAll('[data-claude-browser-empty]').forEach(node=>node.removeAttribute('data-claude-browser-empty'))
doc.querySelectorAll('aside[data-preview-browser] input[data-claude-native-placeholder]').forEach(input=>{input.placeholder=input.dataset.claudeNativePlaceholder;delete input.dataset.claudeNativePlaceholder})
if(frame)win.cancelAnimationFrame(frame)
doc.querySelectorAll('[data-claude-terminal-header]').forEach(node=>node.remove())
doc.querySelectorAll('[data-claude-terminal-tabs]').forEach(node=>{delete node.dataset.claudeTerminalTabs})
doc.querySelectorAll('[data-claude-files-header]').forEach(node=>{delete node.dataset.claudeFilesHeader})
doc.querySelectorAll('[data-claude-file-actions]').forEach(node=>node.remove())
doc.querySelectorAll('[data-claude-native-title]').forEach(node=>{
if(node.dataset.claudeNativeTitle)node.title=node.dataset.claudeNativeTitle
else node.removeAttribute('title')
delete node.dataset.claudeNativeTitle
})
doc.querySelectorAll('[data-claude-mode]').forEach(node=>{delete node.dataset.claudeMode})
doc.querySelectorAll('[data-claude-file-name]').forEach(node=>{delete node.dataset.claudeFileName})
doc.querySelectorAll('[data-claude-files-empty]').forEach(node=>node.remove())
root.removeAttribute(EXPANDED)
}
}
const CLAUDE_FILTER_SKIP=new Set(['node_modules','.git','.hg','.svn','__pycache__','.venv','venv','.tox','.mypy_cache','.pytest_cache','.ruff_cache','.next','.nuxt','.turbo','.cache','.gradle','.idea','.vs','dist','build','target','coverage','.npm','.nuget','.yarn','.cargo','.rustup','.dotnet','.docker'])
const CLAUDE_FILTER_MAX=40000
const CLAUDE_FILTER_SHOWN=200
const CLAUDE_FILE_ICONS={
search:'<circle cx="7" cy="7" r="4.25"/><path d="M10.25 10.25 13.25 13.25"/>',
preview:'<path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z"/><circle cx="8" cy="8" r="2"/>',
done:'<path d="M3.25 8.25 6.5 11.5l6.25-7"/>',
check:'<path d="M3.5 8.25 6.5 11.25 12.5 4.75"/>',
chevron:'<path d="M6.25 3.75 10.5 8l-4.25 4.25"/>',
chevronDown:'<path d="M4 6.25 8 10.25l4-4"/>',
close:'<path d="M4.75 4.75l6.5 6.5M11.25 4.75l-6.5 6.5"/>'
}
const CLAUDE_FILES_SETTINGS_KEY='claude-chat-look.files-settings'
const CLAUDE_TERMINAL_SETTINGS_KEY='claude-chat-look.terminal-settings'
const CLAUDE_TERMINAL_DEFAULTS={cursorStyle:'block',cursorBlink:true,copyOnSelect:false,scrollback:10000}
const CLAUDE_FILES_DEFAULTS={treePosition:'auto',previewTabs:true,autoSave:true,tabIndents:true,wordWrap:true,indentGuides:true,showWhitespace:false,scrollPastEnd:false,tabSize:4}
const CLAUDE_ANNOTATE_COLORS=['#e5484d','#3b82f6','#30a46c','#1c1c1c','#ffffff']
const CLAUDE_ANNOTATE_WIDTHS=[2,4,7,11]
const CLAUDE_ANNOTATE_SHAPES=[['line','Line'],['arrow','Arrow'],['rectangle','Rectangle'],['ellipse','Ellipse'],['step','Step']]
const CLAUDE_ANNOTATE_ICONS={
select:'<path d="M3.75 2.75 12.5 6.6 8.9 7.8l3.35 3.35-1.35 1.35L7.55 9.15l-1.2 3.6z"/>',
pen:'<path d="M10.6 2.9a1.6 1.6 0 0 1 2.3 2.3L5.6 12.5l-3 .8.8-3z"/><path d="m9.6 3.9 2.3 2.3"/>',
line:'<path d="M3 13 13 3"/>',
arrow:'<path d="M3 13 13 3"/><path d="M7 3h6v6"/>',
rectangle:'<rect x="3" y="3.5" width="10" height="9" rx="1"/>',
ellipse:'<circle cx="8" cy="8" r="5"/>',
step:'<circle cx="8" cy="8" r="5.5"/><path d="M7.2 6.4 8.4 5.6v5"/>',
text:'<path d="M3.5 3.5h9M8 3.5v9.5M6.2 13h3.6"/>',
chevron:'<path d="m5 6.5 3 3 3-3"/>',
close:'<path d="m4 4 8 8M12 4l-8 8"/>',
check:'<path d="m3.5 8.5 3 3 6-7"/>'
}
function claudeAnnotatePage(){
if(window.__claudeAnnotate)return
const NS='http://www.w3.org/2000/svg'
const host=document.createElement('claude-annotate')
host.setAttribute('aria-hidden','true')
host.style.cssText='all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:auto;cursor:default;'
const root=host.attachShadow({mode:'open'})
root.innerHTML='<style>'+
'.box{position:fixed;pointer-events:none;box-sizing:border-box}'+
'.m{background:rgba(246,178,107,.66)}.p{background:rgba(147,196,125,.55)}.c{background:rgba(111,168,220,.66)}'+
'.pick{position:fixed;pointer-events:none;box-sizing:border-box;border:2px solid #3b82f6;border-radius:2px;background:rgba(59,130,246,.12)}'+
'.pick b{position:absolute;top:-9px;left:-9px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#3b82f6;color:#fff;font:600 11px/18px system-ui,sans-serif;text-align:center}'+
'.card{position:fixed;display:none;min-width:160px;max-width:260px;padding:8px 10px;border-radius:4px;background:#fff;color:#222;font:12px/1.55 system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.35);pointer-events:none}'+
'.card .h,.card .r{display:flex;justify-content:space-between;gap:18px}.card .t{color:#881280;font-weight:600}.card .s,.card .r span:first-child{color:#555}'+
'.card .a{margin:7px 0 3px;padding-bottom:3px;border-bottom:1px solid #ddd;font-size:10px;letter-spacing:.06em;color:#444;font-weight:600}'+
'svg{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}'+
'.text{position:fixed;min-width:6px;padding:1px 2px;outline:none;white-space:pre;font:600 16px/1.25 system-ui,sans-serif;cursor:text}'+
'.text[contenteditable=true]{outline:1px dashed currentColor}'+
'</style>'
const svg=document.createElementNS(NS,'svg')
const hover=['m','p','c'].map(name=>{const d=document.createElement('div');d.className='box '+name;d.style.display='none';return d})
const card=document.createElement('div')
card.className='card'
const pickLayer=document.createElement('div')
root.append(...hover,pickLayer,svg,card)
const state={tool:'select',shape:'rectangle',color:'#e5484d',width:4,version:0,ended:false}
const marks=[]
const picks=[]
const history=[]
const bump=()=>{state.version++}
const under=(x,y)=>{
host.style.pointerEvents='none'
const element=document.elementFromPoint(x,y)
host.style.pointerEvents='auto'
return element&&element!==host&&element!==document.documentElement?element:null
}
const ROLES={a:el=>el.hasAttribute('href')?'link':'generic',article:'article',aside:'complementary',button:'button',dialog:'dialog',footer:'contentinfo',form:'form',h1:'heading',h2:'heading',h3:'heading',h4:'heading',h5:'heading',h6:'heading',header:'banner',hr:'separator',img:'img',li:'listitem',main:'main',nav:'navigation',ol:'list',option:'option',p:'paragraph',progress:'progressbar',section:'region',select:'combobox',table:'table',tbody:'rowgroup',td:'cell',textarea:'textbox',th:'columnheader',thead:'rowgroup',tr:'row',ul:'list',label:'LabelText',body:'generic',div:'generic',span:'generic',
input:el=>({checkbox:'checkbox',radio:'radio',range:'slider',button:'button',submit:'button',reset:'button',search:'searchbox',number:'spinbutton'})[el.type]||'textbox'}
const roleOf=el=>{const own=el.getAttribute('role');if(own)return own;const r=ROLES[el.localName];return typeof r==='function'?r(el):r||'generic'}
const FROM_CONTENT=new Set(['button','link','heading','listitem','option','cell','columnheader','tab','menuitem','checkbox','radio'])
const clip=(text,n)=>{const t=String(text||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1)+'…':t}
const nameOf=el=>{
const label=el.getAttribute('aria-label');if(label)return clip(label,80)
const by=el.getAttribute('aria-labelledby');if(by)return clip(by.split(/\s+/).map(id=>document.getElementById(id)?.textContent||'').join(' '),80)
if(el.localName==='img')return clip(el.getAttribute('alt'),80)
if(el.labels?.length)return clip(el.labels[0].textContent,80)
if(FROM_CONTENT.has(roleOf(el)))return clip(el.textContent,80)
return clip(el.getAttribute('title'),80)
}
const focusable=el=>el.tabIndex>=0&&!el.disabled&&el.getAttribute('aria-hidden')!=='true'
const selectorOf=el=>{
const parts=[]
for(let node=el;node&&node.nodeType===1&&node!==document.documentElement;node=node.parentElement){
if(node.id&&document.querySelectorAll('#'+CSS.escape(node.id)).length===1){parts.unshift('#'+CSS.escape(node.id));break}
let part=node.localName
const same=node.parentElement?[...node.parentElement.children].filter(n=>n.localName===node.localName):[]
if(same.length>1)part+=':nth-of-type('+(same.indexOf(node)+1)+')'
parts.unshift(part)
}
return parts.join(' > ')
}
const place=(node,x,y,w,h)=>{node.style.left=x+'px';node.style.top=y+'px';node.style.width=Math.max(0,w)+'px';node.style.height=Math.max(0,h)+'px'}
const hideHover=()=>{hover.forEach(d=>{d.style.display='none'});card.style.display='none'}
const showHover=el=>{
const r=el.getBoundingClientRect()
const s=getComputedStyle(el)
const n=k=>parseFloat(s[k])||0
const mt=n('marginTop'),mr=n('marginRight'),mb=n('marginBottom'),ml=n('marginLeft')
const bt=n('borderTopWidth')+n('paddingTop'),br=n('borderRightWidth')+n('paddingRight'),bb=n('borderBottomWidth')+n('paddingBottom'),bl=n('borderLeftWidth')+n('paddingLeft')
place(hover[0],r.left-ml,r.top-mt,r.width+ml+mr,r.height+mt+mb)
place(hover[1],r.left,r.top,r.width,r.height)
place(hover[2],r.left+bl,r.top+bt,r.width-bl-br,r.height-bt-bb)
hover.forEach(d=>{d.style.display='block'})
const size=(Math.round(r.width*10)/ 10)+' × '+(Math.round(r.height*10)/ 10)
card.textContent=''
const row=(cls,a,b)=>{const d=document.createElement('div');d.className=cls;const x=document.createElement('span');x.textContent=a;const y=document.createElement('span');y.textContent=b;d.append(x,y);return d}
const head=row('h',el.localName,size)
head.firstChild.className='t'
head.lastChild.className='s'
const section=document.createElement('div')
section.className='a'
section.textContent='ACCESSIBILITY'
card.append(head,section,row('r','Name',nameOf(el)),row('r','Role',roleOf(el)),row('r','Keyboard-focusable',focusable(el)?'✓':'⃠'))
card.style.display='block'
const cw=card.offsetWidth,ch=card.offsetHeight
const below=r.bottom+mb+8
const top=below+ch<innerHeight?below:Math.max(4,r.top-mt-ch-8)
card.style.left=Math.max(4,Math.min(innerWidth-cw-4,r.left))+'px'
card.style.top=Math.min(innerHeight-ch-4,top)+'px'
}
const layoutPicks=()=>picks.forEach(({element,box})=>{const r=element.getBoundingClientRect();place(box,r.left,r.top,r.width,r.height)})
const togglePick=el=>{
const at=picks.findIndex(p=>p.element===el)
if(at>=0){picks[at].box.remove();picks.splice(at,1)}else{
const box=document.createElement('div')
box.className='pick'
box.append(document.createElement('b'))
pickLayer.append(box)
picks.push({element:el,box})
history.push(['pick',el])
}
picks.forEach((p,i)=>{p.box.firstChild.textContent=String(i+1)})
layoutPicks()
bump()
}
const shape=(name,attrs)=>{const node=document.createElementNS(NS,name);for(const k in attrs)node.setAttribute(k,attrs[k]);return node}
const stroke=()=>({stroke:state.color,'stroke-width':state.width,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'})
const arrowHead=(x1,y1,x2,y2)=>{
const a=Math.atan2(y2-y1,x2-x1),len=8+state.width*2.2
const p=s=>(x2-len*Math.cos(a+s))+','+(y2-len*Math.sin(a+s))
return p(0.45)+' '+x2+','+y2+' '+p(-0.45)
}
const drawShape=(node,kind,x1,y1,x2,y2)=>{
if(kind==='line'||kind==='arrow'){
node.firstChild.setAttribute('d','M'+x1+' '+y1+'L'+x2+' '+y2)
if(kind==='arrow')node.lastChild.setAttribute('points',arrowHead(x1,y1,x2,y2))
}else if(kind==='rectangle'){
Object.entries({x:Math.min(x1,x2),y:Math.min(y1,y2),width:Math.abs(x2-x1),height:Math.abs(y2-y1)}).forEach(([k,v])=>node.firstChild.setAttribute(k,v))
}else{
Object.entries({cx:(x1+x2)/ 2,cy:(y1+y2)/ 2,rx:Math.abs(x2-x1)/ 2,ry:Math.abs(y2-y1)/ 2}).forEach(([k,v])=>node.firstChild.setAttribute(k,v))
}
}
const addMark=node=>{marks.push(node);history.push(['mark',node]);bump()}
let drag=null,editing=null
const commitText=()=>{
const node=editing
editing=null
if(!node)return
node.contentEditable='false'
if(!node.textContent.trim()){node.remove();return}
addMark(node)
}
const startText=(x,y)=>{
const node=document.createElement('div')
node.className='text'
node.style.color=state.color
node.style.fontSize=(12+state.width*2)+'px'
node.style.left=x+'px'
node.style.top=(y-10)+'px'
node.contentEditable='true'
root.append(node)
editing=node
setTimeout(()=>node.focus(),0)
}
host.addEventListener('pointerdown',event=>{
if(event.button!==0)return
if(editing&&event.composedPath().includes(editing))return
commitText()
const x=event.clientX,y=event.clientY
const tool=state.tool==='shape'?state.shape:state.tool
if(tool==='select'){const el=under(x,y);if(el)togglePick(el);return}
if(tool==='text'){event.preventDefault();startText(x,y);return}
if(tool==='step'){
const n=marks.filter(m=>m.dataset?.step).length+1
const r=9+state.width
const g=shape('g',{})
g.dataset.step=String(n)
g.append(shape('circle',{cx:x,cy:y,r,fill:state.color}),shape('text',{x,y,'text-anchor':'middle','dominant-baseline':'central',fill:state.color==='#ffffff'?'#1c1c1c':'#ffffff','font-size':r*1.1,'font-weight':700,'font-family':'system-ui,sans-serif'}))
g.lastChild.textContent=String(n)
svg.append(g)
addMark(g)
return
}
host.setPointerCapture(event.pointerId)
const g=shape('g',stroke())
if(tool==='pen'||tool==='line')g.append(shape('path',{d:'M'+x+' '+y}))
else if(tool==='arrow')g.append(shape('path',{}),shape('polygon',{fill:state.color,stroke:'none'}))
else if(tool==='rectangle')g.append(shape('rect',{rx:2}))
else g.append(shape('ellipse',{}))
svg.append(g)
drag={tool,g,x,y,points:[x+' '+y]}
})
host.addEventListener('pointermove',event=>{
const x=event.clientX,y=event.clientY
if(drag){
if(drag.tool==='pen'){drag.points.push(x+' '+y);drag.g.firstChild.setAttribute('d','M'+drag.points.join('L'))}else drawShape(drag.g,drag.tool,drag.x,drag.y,x,y)
drag.moved=true
return
}
if(state.tool!=='select'){hideHover();return}
const el=under(x,y)
if(el)showHover(el);else hideHover()
})
const endDrag=()=>{
if(!drag)return
const d=drag
drag=null
if(!d.moved&&d.tool!=='pen'){d.g.remove();return}
if(!d.moved)d.g.firstChild.setAttribute('d','M'+d.points[0]+'l0.01 0')
addMark(d.g)
}
host.addEventListener('pointerup',endDrag)
host.addEventListener('pointercancel',endDrag)
for(const type of['pointerdown','pointerup','mousedown','mouseup','click','dblclick','auxclick','contextmenu'])host.addEventListener(type,event=>event.stopPropagation())
host.addEventListener('pointerleave',()=>{if(!drag)hideHover()})
host.addEventListener('wheel',event=>{
host.style.pointerEvents='none'
let node=document.elementFromPoint(event.clientX,event.clientY)
host.style.pointerEvents='auto'
for(;node&&node!==document.body&&node!==document.documentElement;node=node.parentElement){
const s=getComputedStyle(node)
if(/(auto|scroll)/.test(s.overflowY+s.overflowX)&&(node.scrollHeight>node.clientHeight||node.scrollWidth>node.clientWidth))break
}
;(node&&node!==document.body&&node!==document.documentElement?node:document.scrollingElement||document.documentElement).scrollBy(event.deltaX,event.deltaY)
event.preventDefault()
},{passive:false})
const onKey=event=>{
if(editing){
if(event.key==='Escape'||(event.key==='Enter'&&!event.shiftKey)){event.preventDefault();editing.blur();commitText()}
return
}
if(event.key==='Escape'){event.preventDefault();state.ended=true;bump()}else if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){
event.preventDefault()
const last=history.pop()
if(!last)return
if(last[0]==='mark'){last[1].remove();marks.splice(marks.indexOf(last[1]),1);bump()}else if(picks.some(p=>p.element===last[1]))togglePick(last[1])
}
}
const onScroll=()=>{layoutPicks();hideHover()}
window.addEventListener('keydown',onKey,true)
window.addEventListener('scroll',onScroll,true)
window.addEventListener('resize',onScroll)
document.documentElement.append(host)
window.__claudeAnnotate={
set(patch){commitText();Object.assign(state,patch);host.style.cursor=state.tool==='select'?'default':state.tool==='text'?'text':'crosshair';if(state.tool!=='select')hideHover();bump()},
state:()=>({tool:state.tool,shape:state.shape,color:state.color,width:state.width,marks:marks.length,picks:picks.length,version:state.version,ended:state.ended}),
beginCapture(){commitText();hideHover()},
picks:()=>picks.map(({element},i)=>({number:i+1,tag:element.localName,role:roleOf(element),name:nameOf(element),text:clip(element.innerText||element.textContent,120),selector:selectorOf(element)})),
teardown(){
window.removeEventListener('keydown',onKey,true)
window.removeEventListener('scroll',onScroll,true)
window.removeEventListener('resize',onScroll)
host.remove()
delete window.__claudeAnnotate
}
}
}
function installClaudeBrowserAnnotate({document:doc=globalThis.document,window:win=globalThis.window}={}){
const PICKER="button[aria-label='Annotate']"
let session=null
const glyph=name=>claudeGlyph(doc,CLAUDE_ANNOTATE_ICONS[name])
const page=(webview,code)=>webview.executeJavaScript(code).catch(()=>null)
const composerTarget=()=>[...doc.querySelectorAll('[data-composer-target]')].find(node=>!node.closest('[data-pane-hidden]')&&node.checkVisibility())?.dataset.composerTarget||'main'
const stop=()=>{
const s=session
if(!s)return
session=null
win.clearInterval(s.timer)
s.bar.remove()
s.aside.removeAttribute('data-claude-annotating')
doc.removeEventListener('pointerdown',s.onOutside,true)
page(s.webview,'window.__claudeAnnotate && window.__claudeAnnotate.teardown()')
}
const start=aside=>{
const webview=aside.querySelector('webview')
if(!webview)return
const bar=doc.createElement('div')
bar.setAttribute('data-claude-annotate-bar','')
bar.setAttribute('role','toolbar')
bar.setAttribute('aria-label',skinText('Annotate'))
const s={aside,webview,bar,state:null,menu:null,timer:0}
session=s
aside.setAttribute('data-claude-annotating','')
const set=patch=>page(webview,'window.__claudeAnnotate && window.__claudeAnnotate.set('+JSON.stringify(patch)+')').then(sync)
const button=(name,englishLabel,onClick,extra)=>{
const node=doc.createElement('button')
const label=skinText(englishLabel)
node.type='button'
node.setAttribute('aria-label',label)
node.title=label
node.dataset.claudeAnnotateTool=name
if(extra)node.append(extra);else node.append(glyph(name))
node.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();onClick(node)})
return node
}
const closeMenu=()=>{s.menu?.remove();s.menu=null;bar.querySelectorAll('[aria-expanded]').forEach(node=>node.setAttribute('aria-expanded','false'))}
const openMenu=(anchor,rows)=>{
const again=s.menu?.dataset.for===anchor.dataset.claudeAnnotateTool
closeMenu()
if(again)return
const menu=doc.createElement('div')
menu.setAttribute('data-claude-annotate-menu','')
menu.setAttribute('role','menu')
menu.dataset.for=anchor.dataset.claudeAnnotateTool
for(const row of rows){
const item=doc.createElement('button')
item.type='button'
item.setAttribute('role','menuitemradio')
item.setAttribute('aria-checked',row.checked?'true':'false')
item.setAttribute('aria-label',row.label)
item.append(row.lead,...(row.text?[Object.assign(doc.createElement('span'),{textContent:row.text})]:[]))
const tick=glyph('check')
tick.setAttribute('data-claude-annotate-check','')
item.append(tick)
item.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();closeMenu();row.pick()})
menu.append(item)
}
bar.append(menu)
const a=anchor.getBoundingClientRect(),b=bar.getBoundingClientRect()
menu.style.left=Math.max(0,a.left-b.left)+'px'
anchor.setAttribute('aria-expanded','true')
s.menu=menu
}
const dot=()=>{const d=doc.createElement('span');d.setAttribute('data-claude-annotate-dot','');return d}
const stroke=()=>{const d=doc.createElement('span');d.setAttribute('data-claude-annotate-stroke','');return d}
const chevron=(lead)=>{const wrap=doc.createElement('span');wrap.setAttribute('data-claude-annotate-split','');wrap.append(lead,glyph('chevron'));return wrap}
const select=button('select','Select element',()=>set({tool:'select'}))
const pen=button('pen','Draw',()=>set({tool:'pen'}))
const shapeLead=doc.createElement('span')
const shapeButton=button('shape','Shapes',node=>{
if(s.state?.tool!=='shape')set({tool:'shape'})
openMenu(node,CLAUDE_ANNOTATE_SHAPES.map(([value,englishLabel])=>({label:skinText(englishLabel),text:skinText(englishLabel),lead:glyph(value),checked:s.state?.shape===value,pick:()=>set({tool:'shape',shape:value})})))
},chevron(shapeLead))
const text=button('text','Text',()=>set({tool:'text'}))
const colorDot=dot()
const color=button('color','Color',node=>openMenu(node,CLAUDE_ANNOTATE_COLORS.map(value=>{const d=dot();d.style.background=value;return{label:value,lead:d,checked:s.state?.color===value,pick:()=>set({color:value})}})),chevron(colorDot))
const strokeLine=stroke()
const width=button('width','Stroke width',node=>openMenu(node,CLAUDE_ANNOTATE_WIDTHS.map(value=>{const d=stroke();d.style.height=value+'px';return{label:value+' px',lead:d,checked:s.state?.width===value,pick:()=>set({width:value})}})),chevron(strokeLine))
const add=doc.createElement('button')
add.type='button'
add.dataset.claudeAnnotateAdd=''
add.textContent=skinText('Add to chat')
add.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();addToChat()})
const close=button('close','Stop annotating',stop)
const sep=()=>{const d=doc.createElement('span');d.setAttribute('data-claude-annotate-sep','');return d}
const full=[shapeButton,text,sep(),color,width,add]
bar.append(select,pen,...full,sep(),close)
bar.addEventListener('pointerdown',event=>event.stopPropagation())
s.onOutside=event=>{if(s.menu&&!bar.contains(event.target))closeMenu()}
doc.addEventListener('pointerdown',s.onOutside,true)
aside.append(bar)
const sync=state=>{
if(session!==s)return
if(state&&typeof state==='object')s.state=state
const st=s.state
if(!st)return
const used=st.marks+st.picks>0||st.tool!=='select'
for(const node of full)node.hidden=!used
bar.querySelectorAll('[data-claude-annotate-sep]')[0].hidden=!used
for(const[node,tool]of[[select,'select'],[pen,'pen'],[shapeButton,'shape'],[text,'text']])node.setAttribute('aria-pressed',st.tool===tool?'true':'false')
shapeLead.replaceChildren(glyph(st.shape))
colorDot.style.background=st.color
strokeLine.style.height=Math.min(st.width,8)+'px'
add.disabled=st.marks+st.picks===0
}
s.sync=sync
const install=()=>page(webview,'('+claudeAnnotatePage.toString()+')(); JSON.stringify(window.__claudeAnnotate.state())').then(json=>{if(json)sync(JSON.parse(json));else stop()})
install()
s.timer=win.setInterval(()=>{
if(session!==s)return
if(!s.aside.isConnected||!s.webview.isConnected||!s.aside.checkVisibility({visibilityProperty:true})){stop();return}
page(webview,'window.__claudeAnnotate ? JSON.stringify(window.__claudeAnnotate.state()) : null').then(json=>{
if(session!==s)return
if(!json){install();return}
const st=JSON.parse(json)
if(st.ended){stop();return}
if(st.version!==s.state?.version)sync(st)
})
},300)
const addToChat=async()=>{
if(add.disabled)return
closeMenu()
add.disabled=true
await page(webview,'window.__claudeAnnotate && window.__claudeAnnotate.beginCapture()')
await new Promise(resolve=>win.setTimeout(resolve,80))
const picks=JSON.parse(await page(webview,'window.__claudeAnnotate ? JSON.stringify(window.__claudeAnnotate.picks()) : "[]"')||'[]')
let image=null
try{image=await webview.capturePage()}catch{image=null}
const url=webview.getURL?.()||''
const title=webview.getTitle?.()||''
const target=composerTarget()
if(image&&!image.isEmpty?.()){
const blob=await(await win.fetch(image.toDataURL())).blob()
win.dispatchEvent(new win.CustomEvent('hermes:composer-attach-images',{detail:{target,blobs:[new win.File([blob],'Browser.png',{type:'image/png'})]}}))
}
const lines=['In the browser: '+(title&&title!==url?title+' — ':'')+url]
if(picks.length){
lines.push('Selected element'+(picks.length>1?'s':'')+':')
for(const p of picks)lines.push(p.number+'. <'+p.tag+'> '+p.role+(p.name?' "'+p.name+'"':p.text?' "'+p.text+'"':'')+' — '+p.selector)
}
if(image)lines.push('The attached screenshot shows the page'+(picks.length?' with the selected elements numbered':'')+(s.state?.marks?' and my marks':'')+'.')
win.dispatchEvent(new win.CustomEvent('hermes:composer-insert',{detail:{target,text:lines.join('\n'),mode:'block'}}))
win.dispatchEvent(new win.CustomEvent('hermes:composer-focus',{detail:{target}}))
stop()
}
}
const onPicker=event=>{
const picker=event.target?.closest?.(localizedLabels(PICKER))
const aside=picker?.closest('aside[data-preview-browser]')
if(!aside)return
event.preventDefault()
event.stopImmediatePropagation()
if(event.type!=='click')return
const same=session?.aside===aside
stop()
if(!same)start(aside)
}
for(const type of['pointerdown','mousedown','click'])doc.addEventListener(type,onPicker,true)
return()=>{
stop()
for(const type of['pointerdown','mousedown','click'])doc.removeEventListener(type,onPicker,true)
}
}
function claudeFileTree(doc){
const element=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host]) [data-project-tree]")
const key=element&&Object.keys(element).find(name=>name.startsWith('__reactFiber$'))
for(let fiber=key?element[key]:null,depth=0;fiber&&depth<8;fiber=fiber.return,depth++){
const props=fiber.memoizedProps
if(props&&typeof props.onPreviewFile==='function')return{open:props.onPreviewFile,cwd:typeof props.cwd==='string'?props.cwd:''}
}
return null
}
function claudeOpenFileInFiles(doc,win,path,onUnavailable){
const tool=doc.querySelector("[data-claude-pane-tool='folder']")
if(!path||(!tool&&!claudeFileTree(doc)))return false
const waitFor=(test,ms)=>new Promise(resolve=>{
const end=Date.now()+ms
const tick=()=>{const value=test();if(value||Date.now()>end)resolve(value||null);else win.setTimeout(tick,60)}
tick()
})
;(async()=>{
if(tool&&tool.getAttribute('aria-pressed')!=='true'){
tool.click()
await waitFor(()=>tool.getAttribute('aria-pressed')==='true',4000)
}
const tree=await waitFor(()=>claudeFileTree(doc),5000)
if(!tree){onUnavailable?.();return}
const isAbsolute=/^(~|([a-zA-Z]:)?[\\/])/.test(path)||!tree.cwd
tree.open(isAbsolute?path:tree.cwd.replace(/[\\/]+$/,'')+'/'+path)
})()
return true
}
function installClaudeFileBrowser({document:doc=globalThis.document,window:win=globalThis.window}={}){
const root=doc.documentElement
const FILTERING='data-claude-tree-filtering'
const FILE_TAB="[role='tab'][data-tree-tab^='preview-tile:file:']"
const TREE_FILE="[data-tree-group='grp-files'] [role='treeitem'] [draggable='true'][title]"
let frame=0,disposed=false
let previewTab=''
const keep=new Map()
let reopenEditor=0,reopenAt=null,reopenBar=null
const IGNORED_ON='claude-skin:files-ignored-on'
const ignoredOn=new Set()
const ignoredOff=new Set()
try{for(const folder of JSON.parse(readSkinStoredText(win,IGNORED_ON)||'[]'))if(typeof folder==='string')ignoredOn.add(folder)}catch{ignoredOn.clear()}
const settings=(()=>{
let stored={}
try{stored=JSON.parse(readSkinStoredText(win,CLAUDE_FILES_SETTINGS_KEY)||'{}')||{}}catch{stored={}}
return{...CLAUDE_FILES_DEFAULTS,...stored}
})()
const barFor=node=>{for(let at=node;at;at=at.parentElement){const bar=at.querySelector('[data-claude-file-name]');if(bar)return bar}return null}
const editorFor=node=>{for(let at=node;at;at=at.parentElement){const editor=at.querySelector('.cm-editor');if(editor)return editor}return null}
const editorView=editor=>{
for(let node=editor,up=0;node&&up<4;node=node.parentElement,up++){
const key=Object.keys(node).find(name=>name.startsWith('__reactFiber$'))
for(let fiber=key?node[key]:null,depth=0;fiber&&depth<6;fiber=fiber.return,depth++){
for(let hook=fiber.memoizedState,at=0;hook&&typeof hook==='object'&&at<40;hook=hook.next,at++){
const value=hook.memoizedState?.current??hook.memoizedState
if(value&&typeof value.dispatch==='function'&&value.state?.doc&&value.scrollDOM)return value
}
}
}
return null
}
const restoreEditor=async(bar,at)=>{
const zone=bar.closest('[data-tree-group]')
const editor=await waitFor(()=>[...(zone?.querySelectorAll('.cm-editor')||[])].find(node=>!node.closest('[data-pane-hidden]')),3000)
const view=editor&&at&&editorView(editor)
if(!view)return
const end=view.state.doc.length
view.dispatch({selection:{anchor:Math.min(at.anchor,end),head:Math.min(at.head,end)}})
view.scrollDOM.scrollTop=at.top
if(at.focus)view.focus()
}
const saveEditor=(bar,editor,focus)=>{
const save=bar?.querySelector("[data-claude-edit='save']")
if(!save||save.disabled)return false
const view=editor&&editorView(editor)
const range=view?.state.selection.main
reopenAt=range?{anchor:range.anchor,head:range.head,top:view.scrollDOM.scrollTop,focus}:null
reopenBar={zone:bar.closest('[data-tree-group]'),name:bar.dataset.claudeFileName||''}
reopenEditor=Date.now()
save.click()
return true
}
const editors=new Map()
let decorationClass=null
const findDecoration=view=>{
decorationClass??=(async()=>{
const entry=[...doc.scripts].map(script=>script.src).find(src=>/\/index-[\w-]+\.js(\?|$)/.test(src))
if(!entry)return null
const base=entry.replace(/[^/]+$/,'')
const chunk=(await(await win.fetch(entry)).text()).match(/["'`]\.\/(code-editor-[\w-]+\.js)["'`]/)?.[1]
if(!chunk)return null
const source=await(await win.fetch(base+chunk)).text()
for(const dep of[...source.matchAll(/from\s*["']\.\/([\w.-]+\.js)["']/g)].map(match=>match[1])){
const values=Object.values(await import(base+dep))
if(!values.includes(view.constructor))continue
return values.find(value=>typeof value==='function'&&typeof value.line==='function'&&typeof value.mark==='function'&&typeof value.set==='function')||null
}
return null
})().catch(()=>null)
return decorationClass
}
const columns=(text,end,size)=>{let column=0;for(let at=0;at<end;at++)column=text[at]==='\t'?column+size-(column%size):column+1;return column}
const decorate=(Decoration,view)=>{
const marks=[]
const size=settings.tabSize
for(const{from,to}of view.visibleRanges){
for(let pos=from;pos<=to;){
const line=view.state.doc.lineAt(pos)
const text=line.text
if(settings.indentGuides){
let at=0
while(at<text.length&&(text[at]===' '||text[at]==='\t'))at++
const levels=at<text.length?Math.floor(columns(text,at,size)/ size):0
if(levels)marks.push(Decoration.line({class:'cm-claude-indent',attributes:{style:'--cs-indent-levels: '+levels}}).range(line.from))
}
if(settings.showWhitespace)for(const match of text.matchAll(/ +|\t/g))marks.push(Decoration.mark({class:match[0]==='\t'?'cm-claude-tab':'cm-claude-space'}).range(line.from+match.index,line.from+match.index+match[0].length))
pos=line.to+1
}
}
return Decoration.set(marks,true)
}
const extensionsFor=entry=>{
const{view}=entry
const EditorView=view.constructor,EditorState=view.state.constructor
const list=[]
if(EditorState.tabSize)list.push(EditorState.tabSize.of(settings.tabSize))
if(settings.wordWrap&&EditorView.lineWrapping)list.push(EditorView.lineWrapping)
if((settings.indentGuides||settings.showWhitespace)&&entry.Decoration&&EditorView.decorations)list.push(EditorView.decorations.of(current=>decorate(entry.Decoration,current)))
return list
}
const configure=entry=>{try{entry.view.dispatch({effects:entry.compartment.reconfigure(extensionsFor(entry))})}catch{editors.delete(entry.editor)}}
const setupEditor=editor=>{
const view=editorView(editor)
const known=view?.state.config?.compartments&&[...view.state.config.compartments.keys()][0]
const StateEffect=known?.reconfigure?.([])?.constructor
if(!view||!StateEffect?.appendConfig)return null
const entry={editor,view,compartment:new known.constructor(),Decoration:null}
try{view.dispatch({effects:StateEffect.appendConfig.of(entry.compartment.of(extensionsFor(entry)))})}catch{return null}
findDecoration(view).then(Decoration=>{if(Decoration&&!disposed&&editors.get(editor)===entry){entry.Decoration=Decoration;configure(entry)}})
return entry
}
const indent=(view,back)=>{
const{state}=view
const size=settings.tabSize
const EditorSelection=state.selection.constructor
if(!back&&state.selection.ranges.every(range=>range.empty)){
view.dispatch({...state.changeByRange(range=>{
const line=state.doc.lineAt(range.head)
const insert=' '.repeat(size-(columns(line.text,range.head-line.from,size)%size))
return{changes:{from:range.head,insert},range:EditorSelection.cursor(range.head+insert.length)}
}),scrollIntoView:true,userEvent:'input.indent'})
return
}
const lines=new Set()
for(const range of state.selection.ranges){
const last=state.doc.lineAt(range.to>range.from&&state.doc.lineAt(range.to).from===range.to?range.to-1:range.to).number
for(let number=state.doc.lineAt(range.from).number;number<=last;number++)lines.add(number)
}
const changes=[]
for(const number of lines){
const line=state.doc.line(number)
if(!back){if(line.length)changes.push({from:line.from,insert:' '.repeat(size)});continue}
const lead=line.text.match(/^(\t| {1,})/)?.[0]||''
const cut=lead==='\t'?1:Math.min(lead.length,size)
if(cut)changes.push({from:line.from,to:line.from+cut})
}
if(changes.length)view.dispatch({changes,userEvent:back?'delete.dedent':'input.indent'})
}
const tabPath=tab=>{
let id=(tab.getAttribute('data-tree-tab')||'').replace(/#\d+$/,'').slice('preview-tile:file:'.length)
try{id=decodeURIComponent(id)}catch{ /* keep it raw */}
const at=id.indexOf('file://')
return canonicalPath(at>=0?id.slice(at+'file://'.length):id)
}
const fileTabs=()=>[...doc.querySelectorAll(FILE_TAB)]
const tabFor=path=>{const want=canonicalPath(path);return fileTabs().find(tab=>tabPath(tab)===want)||null}
const glyph=name=>claudeGlyph(doc,CLAUDE_FILE_ICONS[name])
const waitFor=(test,ms=4000)=>new Promise(resolve=>{
const end=Date.now()+ms
const tick=()=>{
const value=disposed?null:test()
if(value||disposed||Date.now()>end)resolve(value||null)
else win.setTimeout(tick,50)
}
tick()
})
const keepOpen=path=>{
const key=canonicalPath(path)
keep.set(key,Date.now())
win.setTimeout(()=>{if(Date.now()-(keep.get(key)||0)>=2500)keep.delete(key)},2600)
const tab=tabFor(path)
if(tab&&tab.getAttribute('data-tree-tab')===previewTab){previewTab='';schedule()}
}
const settle=async(path,alreadyOpen)=>{
if(alreadyOpen)return
const tab=await waitFor(()=>tabFor(path))
if(!tab)return
const id=tab.getAttribute('data-tree-tab')
const previous=previewTab
previewTab=keep.has(canonicalPath(path))||!settings.previewTabs?'':id
if(previous&&previous!==id)fileTabs().find(other=>other.getAttribute('data-tree-tab')===previous)?.querySelector(localizedLabels("button[aria-label='Close']"))?.click()
schedule()
}
const tree=()=>claudeFileTree(doc)
const openFile=path=>{
const opener=tree()
if(!opener)return
const alreadyOpen=Boolean(tabFor(path))
opener.open(path)
settle(path,alreadyOpen)
}
let index=null,query='',active=0,results=[],resultsFrame=0
const listDir=async(path,local)=>{
const bridge=win.hermesDesktop
const listing=local?await bridge.readDir(path):await bridge.api({path:'/api/fs/list?path='+encodeURIComponent(path)})
return!listing||listing.error||!Array.isArray(listing.entries)?[]:listing.entries
}
const buildIndex=folder=>{
const own={root:folder,files:[],done:false,at:Date.now()}
index=own
const bridge=win.hermesDesktop
if(!bridge||!folder){own.done=true;return own}
const base=canonicalPath(folder).replace(/\/$/,'')
;(async()=>{
let local=false
try{const probe=await bridge.readDir?.(folder);local=Boolean(probe&&!probe.error&&probe.entries?.length)}catch{local=false}
if(!local&&typeof bridge.api!=='function'){own.done=true;return}
const queue=[folder]
let busy=0
const worker=async()=>{
while(index===own&&!disposed&&own.files.length<CLAUDE_FILTER_MAX){
if(!queue.length){
if(!busy)return
await new Promise(resolve=>win.setTimeout(resolve,25))
continue
}
const dir=queue.shift()
busy++
let entries=[]
try{entries=await listDir(dir,local)}catch{entries=[]}
busy--
for(const entry of entries){
const name=String(entry?.name||'')
if(!name)continue
const path=String(entry.path||String(dir).replace(/[\\/]$/,'')+'/'+name)
if(entry.isDirectory){if(!CLAUDE_FILTER_SKIP.has(name))queue.push(path);continue}
const full=canonicalPath(path)
const rel=full.startsWith(base+'/')?full.slice(base.length+1):full
own.files.push({path,name,rel,lower:rel.toLowerCase(),lowerName:name.toLowerCase()})
}
if(query)scheduleResults()
}
}
await Promise.all(Array.from({length:6},worker))
own.done=true
if(index===own&&query)scheduleResults()
})()
return own
}
const currentIndex=()=>{
const folder=tree()?.cwd||''
if(!index||index.root!==folder||(index.done&&Date.now()-index.at>120000))buildIndex(folder)
return index
}
const match=text=>{
const needle=text.toLowerCase()
const found=[]
for(const file of index?.files||[]){
if(!file.lower.includes(needle))continue
const at=file.lowerName.indexOf(needle)
found.push([at===0?0:at>0?1:2,file.rel.length,file])
}
found.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||(a[2].lower<b[2].lower?-1:a[2].lower>b[2].lower?1:a[2].rel<b[2].rel?-1:a[2].rel>b[2].rel?1:0))
return found.slice(0,CLAUDE_FILTER_SHOWN).map(entry=>entry[2])
}
const resultsBox=()=>doc.querySelector('[data-claude-tree-results]')
const renderResults=()=>{
resultsFrame=0
const box=resultsBox()
if(!box||!query)return
results=match(query)
if(active>=results.length)active=Math.max(0,results.length-1)
const rows=results.map((file,at)=>{
const row=doc.createElement('div')
row.dataset.claudeResult=String(at)
row.setAttribute('role','option')
row.setAttribute('aria-selected',at===active?'true':'false')
row.title=file.path
const icon=doc.createElement('span')
icon.setAttribute('data-claude-result-icon','')
const name=doc.createElement('span')
name.setAttribute('data-claude-result-name','')
name.textContent=file.name
const dir=doc.createElement('span')
dir.setAttribute('data-claude-result-dir','')
dir.textContent=file.rel.slice(0,Math.max(0,file.rel.length-file.name.length-1))
row.append(icon,name,dir)
return row
})
const note=text=>{const node=doc.createElement('div');node.setAttribute('data-claude-results-note','');node.textContent=text;return node}
if(!index?.done)rows.push(note(skinText('Searching…')))
else if(!results.length)rows.push(note(skinText('No matching files')))
box.replaceChildren(...rows)
box.querySelector("[aria-selected='true']")?.scrollIntoView({block:'nearest'})
}
const scheduleResults=()=>{if(!resultsFrame&&!disposed)resultsFrame=win.setTimeout(renderResults,80)}
const setQuery=text=>{
query=text.trim()
active=0
if(query)currentIndex()
if(query)root.setAttribute(FILTERING,'')
else{root.removeAttribute(FILTERING);resultsBox()?.replaceChildren()}
if(query){if(resultsFrame)win.clearTimeout(resultsFrame);resultsFrame=0;renderResults()}
}
const filterField=()=>{
const field=doc.createElement('div')
field.setAttribute('data-claude-tree-filter','')
const input=doc.createElement('input')
input.type='text'
input.placeholder=skinText('Filter files…')
input.setAttribute('aria-label',skinText('Filter files'))
input.spellcheck=false
input.addEventListener('input',()=>setQuery(input.value))
input.addEventListener('keydown',event=>{
if(event.key==='ArrowDown'||event.key==='ArrowUp'){
event.preventDefault()
if(!results.length)return
const box=resultsBox()
box?.children[active]?.setAttribute('aria-selected','false')
active=(active+(event.key==='ArrowDown'?1:results.length-1))%results.length
const row=box?.children[active]
row?.setAttribute('aria-selected','true')
row?.scrollIntoView({block:'nearest'})
}else if(event.key==='Enter'){
event.preventDefault()
const file=results[active]
if(file)openFile(file.path)
}else if(event.key==='Escape'){
event.preventDefault()
if(input.value){input.value='';setQuery('')}else input.blur()
}
})
field.append(glyph('search'),input)
return field
}
const onResultClick=event=>{
const row=event.target?.closest?.('[data-claude-tree-results] [data-claude-result]')
if(!row)return
const file=results[Number(row.dataset.claudeResult)]
if(!file)return
active=Number(row.dataset.claudeResult)
for(const other of row.parentElement.children)other.setAttribute?.('aria-selected',other===row?'true':'false')
if(event.detail>1)keepOpen(file.path)
else openFile(file.path)
}
const onSearch=()=>{
const view=root.getAttribute('data-claude-files-view')
if(view==='file'||view==='empty')root.dispatchEvent(new win.CustomEvent('claude-tree-toggle'))
win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>doc.querySelector('[data-claude-tree-filter] > input')?.focus()))
}
const place=()=>{
frame=0
if(disposed)return
let previewShown=false
for(const tab of fileTabs()){
const on=Boolean(previewTab)&&tab.getAttribute('data-tree-tab')===previewTab
if(on)previewShown=true
if(on!==tab.hasAttribute('data-claude-preview-tab'))tab.toggleAttribute('data-claude-preview-tab',on)
}
if(previewTab&&!previewShown)previewTab=''
const projectTree=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host]) [data-project-tree]")
if(projectTree){
let list=projectTree.parentElement.querySelector(':scope > [data-claude-tree-results]')
let field=projectTree.parentElement.querySelector(':scope > [data-claude-tree-filter]')
if(!field){
doc.querySelectorAll('[data-claude-tree-filter], [data-claude-tree-results]').forEach(node=>node.remove())
field=filterField()
list=doc.createElement('div')
list.setAttribute('data-claude-tree-results','')
list.setAttribute('role','listbox')
list.setAttribute('aria-label',skinText('Matching files'))
if(query)field.querySelector('input').value=query
}
if(projectTree.previousElementSibling!==list||list.previousElementSibling!==field)projectTree.before(field,list)
if(query&&!list.childElementCount)scheduleResults()
}
root.toggleAttribute(FILTERING,Boolean(query&&projectTree))
if(reopenBar&&Date.now()-reopenEditor>5000)reopenBar=reopenAt=null
for(const bar of doc.querySelectorAll('[data-claude-file-name]')){
for(const control of bar.querySelectorAll('button:not([data-claude-edit-done])')){
const kind=control.querySelector("svg[class*='tabler-icon-pencil']")?'open'
:control.querySelector("svg[class*='tabler-icon-check']")?'save'
:control.querySelector("svg[class*='tabler-icon-x']")?'cancel':''
if(!kind||control.dataset.claudeEdit===kind)continue
control.dataset.claudeEdit=kind
if(kind==='open'){
if(!('claudeNativeTitle' in control.dataset))control.dataset.claudeNativeTitle=control.getAttribute('title')||''
if(!('claudeNativeLabel' in control.dataset))control.dataset.claudeNativeLabel=control.getAttribute('aria-label')||''
control.title=skinText('Edit')
control.setAttribute('aria-label',control.title)
}
}
if(reopenBar&&!bar.closest('[data-pane-hidden]')&&bar.closest('[data-tree-group]')===reopenBar.zone&&(bar.dataset.claudeFileName||'')===reopenBar.name&&!bar.querySelector("[data-claude-edit='save']")){
const reopen=Date.now()-reopenEditor<5000&&bar.querySelector("[data-claude-edit='open']")
if(reopen){
const at=reopenAt
reopenBar=reopenAt=null
reopenEditor=0
reopen.click()
restoreEditor(bar,at)
}
}
const editor=bar.querySelector("[data-claude-edit='save']")&&editorFor(bar)
if(editor){
let entry=editors.get(editor)
if(entry&&entry.compartment.get(entry.view.state)===undefined)entry=null
if(!entry){entry=setupEditor(editor);if(entry)editors.set(editor,entry)}
const content=editor.querySelector('.cm-content')
if(content&&!editor.style.getPropertyValue('--cs-space-width')){
const probe=doc.createElement('canvas').getContext?.('2d')
if(probe){
const font=win.getComputedStyle(content)
probe.font=font.fontStyle+' '+font.fontWeight+' '+font.fontSize+' '+font.fontFamily
editor.style.setProperty('--cs-space-width',probe.measureText(' ').width+'px')
}
}
const scroller=editor.querySelector('.cm-scroller')
if(scroller&&resizer&&!watched.has(scroller)){
watched.add(scroller)
resizer.observe(scroller)
}
if(scroller&&settings.scrollPastEnd){
const height=scroller.clientHeight+'px'
if(editor.style.getPropertyValue('--cs-editor-height')!==height)editor.style.setProperty('--cs-editor-height',height)
}
}
if(bar.closest('[data-pane-hidden]'))continue
const save=bar.querySelector("[data-claude-edit='save']")
let done=bar.querySelector('[data-claude-edit-done]')
if(save){
const markdown=/\.(md|mdx|markdown)$/i.test(bar.dataset.claudeFileName||'')
const name=markdown?'preview':'done'
if(!done||done.dataset.claudeEditDone!==name){
done?.remove()
done=doc.createElement('button')
done.type='button'
done.dataset.claudeEditDone=name
done.title=markdown?skinText('Preview'):skinText('done')
done.setAttribute('aria-label',done.title)
done.append(glyph(name))
done.addEventListener('click',event=>{
event.preventDefault()
event.stopPropagation()
const pending=bar.querySelector("[data-claude-edit='save']")
if(pending&&!pending.disabled)pending.click()
else bar.querySelector("[data-claude-edit='cancel']")?.click()
})
}
if(bar.lastElementChild!==done)bar.append(done)
const tab=bar.closest('[data-tree-group]')?.querySelector(FILE_TAB+"[aria-selected='true']")
if(tab&&tab.getAttribute('data-tree-tab')===previewTab){previewTab='';tab.removeAttribute('data-claude-preview-tab')}
}else{
done?.remove()
}
}
for(const editor of[...editors.keys()])if(!editor.isConnected)editors.delete(editor)
placeTabs()
applyTerminals()
const eye=doc.querySelector("[data-claude-files-header] > button[aria-pressed='false']:has(.codicon-eye-closed)")
const folder=eye&&tree()?.cwd
if(folder&&!ignoredOff.has(folder)){
ignoredOn.add(folder)
writeSkinStoredText(win,IGNORED_ON,JSON.stringify([...ignoredOn]))
eye.click()
}
}
const TAB_MIN=96,TAB_GAP=4
let tabList=null
const closeTabList=()=>{
tabList?.remove()
tabList=null
doc.querySelectorAll('[data-claude-tab-more][aria-expanded="true"]').forEach(node=>node.setAttribute('aria-expanded','false'))
}
const openTabList=more=>{
if(tabList){closeTabList();return}
const hidden=[...(more.parentElement?.querySelectorAll(FILE_TAB+'[data-claude-tab-overflow]')||[])]
if(!hidden.length)return
tabList=doc.createElement('div')
tabList.setAttribute('data-claude-tab-list','')
tabList.setAttribute('role','menu')
for(const tab of hidden){
const row=doc.createElement('div')
row.setAttribute('role','menuitem')
row.title=tabPath(tab).split('/').pop()
const icon=doc.createElement('span')
icon.setAttribute('data-claude-result-icon','')
const name=doc.createElement('span')
name.textContent=row.title
const close=doc.createElement('button')
close.type='button'
close.setAttribute('aria-label',skinText('close-named',row.title))
close.append(glyph('close'))
close.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();closeTabList();tab.querySelector(localizedLabels("button[aria-label='Close']"))?.click()})
row.append(icon,name,close)
row.addEventListener('click',()=>{
closeTabList()
const target=tab.querySelector('.pane-tab-content')||tab
for(const type of['pointerdown','mousedown','pointerup','mouseup'])target.dispatchEvent(new(type.startsWith('pointer')&&win.PointerEvent?win.PointerEvent:win.MouseEvent)(type,{bubbles:true,cancelable:true,button:0,buttons:type.endsWith('down')?1:0,pointerType:'mouse',isPrimary:true}))
})
tabList.append(row)
}
doc.body.append(tabList)
more.setAttribute('aria-expanded','true')
const box=more.getBoundingClientRect()
tabList.style.left=Math.max(8,box.right-tabList.offsetWidth)+'px'
tabList.style.top=Math.round(box.bottom+6)+'px'
}
const resizer=win.ResizeObserver?new win.ResizeObserver(()=>schedule()):null
const watched=new WeakSet()
const placeTabs=()=>{
for(const node of doc.querySelectorAll("[data-claude-preview-column] [data-zone-tabstrip], [data-tree-group='grp-files']:not([data-pane-host])"))if(resizer&&!watched.has(node)){watched.add(node);resizer.observe(node)}
const files=root.hasAttribute('data-claude-file-joined')||root.hasAttribute('data-claude-file-over')
for(const strip of doc.querySelectorAll('[data-claude-preview-column] [data-zone-tabstrip]')){
const list=strip.querySelector(":scope > [role='tablist']")
const tabs=[...(list?.querySelectorAll(FILE_TAB)||[])]
let more=strip.querySelector(':scope > [data-claude-tab-more]')
const fits=width=>Math.max(1,Math.floor((width+TAB_GAP)/(TAB_MIN+TAB_GAP)))
const wanted=files&&list?tabs.length>fits(list.clientWidth+(more?more.offsetWidth+TAB_GAP:0)):false
if(wanted&&!more){
more=doc.createElement('button')
more.type='button'
more.setAttribute('data-claude-tab-more','')
more.setAttribute('aria-label',skinText('More tabs'))
more.setAttribute('aria-haspopup','menu')
more.setAttribute('aria-expanded','false')
more.title=skinText('More tabs')
more.append(glyph('chevronDown'))
more.addEventListener('pointerdown',event=>event.stopPropagation())
more.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();openTabList(more)})
}
if(!wanted){more?.remove();more=null}
if(more&&list.nextElementSibling!==more)list.after(more)
const count=wanted?fits(list.clientWidth):tabs.length
const active=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true')
const shown=new Set(tabs.slice(0,count))
if(active>=count){shown.delete(tabs[count-1]);shown.add(tabs[active])}
for(const tab of tabs)if(shown.has(tab)===tab.hasAttribute('data-claude-tab-overflow'))tab.toggleAttribute('data-claude-tab-overflow',!shown.has(tab))
for(const tab of tabs){
const tight=shown.has(tab)&&tab.getBoundingClientRect().width<46
if(tight!==tab.hasAttribute('data-claude-tab-tight'))tab.toggleAttribute('data-claude-tab-tight',tight)
}
}
const filesCard=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host])")
const fileCard=doc.querySelector('[data-claude-preview-column] > [data-tree-group]:not([data-pane-host])')
const span=root.hasAttribute('data-claude-tree-left')&&root.hasAttribute('data-claude-file-joined')&&root.getAttribute('data-claude-files-view')==='both'&&filesCard&&fileCard
?Math.round(fileCard.getBoundingClientRect().left-filesCard.getBoundingClientRect().left):0
const value=span>0?span+'px':''
if(root.style.getPropertyValue('--cs-tree-span')!==value)value?root.style.setProperty('--cs-tree-span',value):root.style.removeProperty('--cs-tree-span')
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const onTreeClick=event=>{
if(event.button!==0||event.detail>1||event.shiftKey||event.metaKey||event.ctrlKey||event.altKey)return
const row=event.target?.closest?.("[data-tree-group='grp-files'] [role='treeitem'] [draggable='true']")
if(!row||row.hasAttribute('aria-expanded')||row.querySelector('input'))return
const path=row.getAttribute('title')||''
const alreadyOpen=Boolean(path&&tabFor(path))
const{clientX,clientY}=event
win.setTimeout(()=>{
if(!row.isConnected||row.querySelector('input'))return
row.dispatchEvent(new win.MouseEvent('dblclick',{bubbles:true,cancelable:true,detail:2,clientX,clientY}))
if(path)settle(path,alreadyOpen)
},0)
}
const onSourceClick=event=>{
const source=event.target?.closest?.("[data-claude-file-name] > [data-claude-mode='source']")
const edit=source?.parentElement.querySelector("[data-claude-edit='open']")
if(!edit)return
event.preventDefault()
event.stopPropagation()
edit.click()
}
const onDoubleClick=event=>{
if(!event.isTrusted)return
const row=event.target?.closest?.(TREE_FILE)
if(row&&!row.hasAttribute('aria-expanded')){keepOpen(row.getAttribute('title'));return}
const tab=event.target?.closest?.(FILE_TAB)
if(tab&&tab.getAttribute('data-tree-tab')===previewTab){previewTab='';schedule()}
}
const filesOpen=()=>root.getAttribute('data-claude-files-hidden')!=='true'&&Boolean(doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host])"))
const onKeyDown=event=>{
if((event.ctrlKey||event.metaKey)&&event.shiftKey&&!event.altKey&&event.key.toLowerCase()==='y'&&filesOpen()&&root.getAttribute('data-claude-last-pane')!=='changes'){
event.preventDefault()
event.stopPropagation()
root.dispatchEvent(new win.CustomEvent('claude-tree-toggle'))
return
}
const editor=event.target?.closest?.('.cm-editor')
const bar=editor&&barFor(editor)
const save=bar?.querySelector("[data-claude-edit='save']")
if(!save)return
if(event.key==='Tab'&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
event.stopPropagation()
if(!settings.tabIndents)return
event.preventDefault()
const view=editorView(editor)
if(view)indent(view,event.shiftKey)
}else if((event.ctrlKey||event.metaKey)&&!event.altKey&&event.key.toLowerCase()==='s'){
event.preventDefault()
event.stopPropagation()
saveEditor(bar,editor,true)
}else if(event.key==='Escape'&&!save.disabled){
event.preventDefault()
event.stopPropagation()
}
}
const onFocusOut=event=>{
if(!settings.autoSave)return
const editor=event.target?.closest?.('.cm-editor')
const next=event.relatedTarget
if(!editor||editor.contains(next))return
const bar=barFor(editor)
if(!bar||bar.contains(next)||next?.closest?.(localizedLabels("[data-claude-files-menu], [data-claude-terminal-action='more'], [role='tab'] button[aria-label='Close']")))return
win.setTimeout(()=>{if(bar.isConnected&&editor.isConnected&&!(reopenBar&&Date.now()-reopenEditor<5000))saveEditor(bar,editor,!doc.hasFocus())},120)
}
let closing=false
const onTabClose=event=>{
if(closing||!settings.autoSave)return
const close=event.target?.closest?.(FILE_TAB+localizedLabels(" button[aria-label='Close']"))
const tab=close?.closest(FILE_TAB)
if(!tab||tab.getAttribute('aria-selected')!=='true')return
const bar=[...(tab.closest('[data-tree-group]')?.querySelectorAll('[data-claude-file-name]')||[])].find(node=>!node.closest('[data-pane-hidden]'))
const save=bar?.querySelector("[data-claude-edit='save']")
if(!save||save.disabled)return
event.preventDefault()
event.stopPropagation()
reopenBar=null
save.click()
waitFor(()=>!bar.isConnected||!bar.querySelector("[data-claude-edit='save']"),6000).then(saved=>{
if(!saved||!close.isConnected)return
closing=true
try{close.click()}finally{closing=false}
})
}
let menu=null,submenu=null,menuAnchor=null
const terminalSettings=(()=>{
let stored={}
try{stored=JSON.parse(readSkinStoredText(win,CLAUDE_TERMINAL_SETTINGS_KEY)||'{}')||{}}catch{stored={}}
return{...CLAUDE_TERMINAL_DEFAULTS,...stored}
})()
const terminals=new Map()
const readOnlyTerminals=new WeakSet()
const terminalOf=element=>{
for(let node=element,up=0;node&&up<8;node=node.parentElement,up++){
const key=Object.keys(node).find(name=>name.startsWith('__reactFiber$'))
for(let fiber=key?node[key]:null,depth=0;fiber&&depth<6;fiber=fiber.return,depth++){
for(let hook=fiber.memoizedState,at=0;hook&&typeof hook==='object'&&at<40;hook=hook.next,at++){
const value=hook.memoizedState?.current??hook.memoizedState
if(value&&typeof value.onSelectionChange==='function'&&typeof value.getSelection==='function'&&value.options)return value
}
}
}
return null
}
const applyTerminals=()=>{
for(const element of doc.querySelectorAll('.xterm')){
let term=terminals.get(element)
if(!term){
if(readOnlyTerminals.has(element))continue
term=terminalOf(element)
if(term?.options.disableStdin)readOnlyTerminals.add(element)
if(!term||term.options.disableStdin)continue
terminals.set(element,term)
term.__claudeOriginal??={cursorStyle:term.options.cursorStyle,cursorBlink:term.options.cursorBlink,scrollback:term.options.scrollback}
try{
term.__claudeCopy?.dispose?.()
term.__claudeCopy=term.onSelectionChange(()=>{
if(!terminalSettings.copyOnSelect)return
const text=term.getSelection()
if(!text)return
const bridge=win.hermesDesktop?.writeClipboard
Promise.resolve(typeof bridge==='function'?bridge(text):win.navigator.clipboard?.writeText(text)).catch(()=>{})
})
}catch{ /* no selection events */}
}
const wanted={cursorStyle:terminalSettings.cursorStyle,cursorBlink:Boolean(terminalSettings.cursorBlink),scrollback:terminalSettings.scrollback}
for(const[name,value]of Object.entries(wanted)){try{if(term.options[name]!==value)term.options[name]=value}catch{ /* option gone */}}
}
for(const element of[...terminals.keys()])if(!element.isConnected)terminals.delete(element)
}
const applyTerminalSettings=()=>{
writeSkinStoredText(win,CLAUDE_TERMINAL_SETTINGS_KEY,JSON.stringify(terminalSettings))
applyTerminals()
}
const terminalItems=()=>{
const styles=[['block','Block'],['bar','Bar'],['underline','Underline']]
const lines=size=>skinText('lines',size.toLocaleString(skinIntlLocale()))
return[
{label:'Cursor style',value:styles.find(([key])=>key===terminalSettings.cursorStyle)?.[1]||'Block',
sub:styles.map(([key,label])=>({label,checked:terminalSettings.cursorStyle===key,onSelect:()=>{terminalSettings.cursorStyle=key;applyTerminalSettings()}}))},
{label:'Blink cursor',checked:Boolean(terminalSettings.cursorBlink),onSelect:()=>{terminalSettings.cursorBlink=!terminalSettings.cursorBlink;applyTerminalSettings()}},
{label:'Copy on select',checked:Boolean(terminalSettings.copyOnSelect),onSelect:()=>{terminalSettings.copyOnSelect=!terminalSettings.copyOnSelect;applyTerminalSettings()}},
{label:'Scrollback',value:lines(terminalSettings.scrollback),
sub:[1000,5000,10000].map(size=>({label:lines(size),checked:terminalSettings.scrollback===size,onSelect:()=>{terminalSettings.scrollback=size;applyTerminalSettings()}}))}
]
}
const applySettings=()=>{
writeSkinStoredText(win,CLAUDE_FILES_SETTINGS_KEY,JSON.stringify(settings))
root.toggleAttribute('data-claude-tree-left',settings.treePosition==='left')
root.toggleAttribute('data-claude-autosave',Boolean(settings.autoSave))
root.toggleAttribute('data-claude-scroll-past-end',Boolean(settings.scrollPastEnd))
root.style.setProperty('--cs-tab-size',String(settings.tabSize))
if(!settings.previewTabs)previewTab=''
for(const entry of editors.values())configure(entry)
schedule()
}
const closeMenu=()=>{
const refocus=menuAnchor&&(menu?.contains(doc.activeElement)||submenu?.contains(doc.activeElement))
submenu?.remove()
menu?.remove()
menu=submenu=null
if(refocus&&menuAnchor.isConnected)menuAnchor.focus()
menuAnchor=null
doc.querySelectorAll("[data-claude-terminal-action='more'][aria-expanded='true']").forEach(node=>node.setAttribute('aria-expanded','false'))
}
const menuRow=(item,inSub)=>{
const row=doc.createElement('div')
row.setAttribute('role',item.checked===undefined?'menuitem':'menuitemcheckbox')
if(item.checked!==undefined)row.setAttribute('aria-checked',item.checked?'true':'false')
row.dataset.claudeMenuRow=''
if(item.disabled)row.setAttribute('aria-disabled','true')
row.tabIndex=-1
const label=doc.createElement('span')
label.textContent=skinText(item.label)
row.append(label)
const tail=doc.createElement('span')
tail.dataset.claudeMenuTail=''
if(item.checked){const check=glyph('check');check.dataset.claudeMenuCheck='';tail.append(check)}
if(item.hint){const hint=doc.createElement('span');hint.dataset.claudeMenuHint='';hint.textContent=item.hint;tail.append(hint)}
if(item.value){const value=doc.createElement('span');value.dataset.claudeMenuHint='';value.textContent=skinText(item.value);tail.append(value)}
if(item.sub){tail.append(glyph('chevron'));row.setAttribute('aria-haspopup','menu')}
row.append(tail)
const openSub=()=>{
if(inSub)return
submenu?.remove()
submenu=null
menu?.querySelectorAll('[data-claude-menu-open]').forEach(node=>node.removeAttribute('data-claude-menu-open'))
if(!item.sub)return
row.setAttribute('data-claude-menu-open','')
submenu=buildMenu(item.sub,true)
doc.body.append(submenu)
const box=row.getBoundingClientRect(),outer=menu.getBoundingClientRect()
const left=outer.left-submenu.offsetWidth-4
submenu.style.left=Math.max(8,left<8?outer.right+4:left)+'px'
submenu.style.top=Math.max(8,Math.min(box.top-5,win.innerHeight-submenu.offsetHeight-8))+'px'
}
row.addEventListener('pointerenter',openSub)
row.addEventListener('click',event=>{
event.preventDefault()
event.stopPropagation()
if(item.sub){openSub();return}
if(item.disabled)return
closeMenu()
item.onSelect()
})
return row
}
const buildMenu=(items,inSub)=>{
const box=doc.createElement('div')
box.setAttribute('data-claude-files-menu',inSub?'sub':'main')
box.setAttribute('role','menu')
for(const item of items){
if(item==='-'){const rule=doc.createElement('div');rule.setAttribute('role','separator');box.append(rule);continue}
box.append(menuRow(item,inSub))
}
box.addEventListener('pointerdown',event=>event.stopPropagation())
return box
}
const toggleSetting=key=>()=>{settings[key]=!settings[key];applySettings()}
const menuItems=()=>{
const view=root.getAttribute('data-claude-files-view')
const positions=[['auto','Automatic'],['left','Left'],['right','Right']]
const eye=doc.querySelector("[data-claude-files-header] > button:has(.codicon-eye, .codicon-eye-closed), [data-tree-group='grp-files']:not([data-pane-host]) [class*='group/project-header'] > button:has(.codicon-eye, .codicon-eye-closed)")
return[
{label:'Show file tree',checked:view!=='file'&&view!=='empty',hint:'Ctrl+Shift+Y',onSelect:()=>root.dispatchEvent(new win.CustomEvent('claude-tree-toggle'))},
...(eye?[{
label:'Show gitignored files',
checked:eye.getAttribute('aria-pressed')==='true',
onSelect:()=>{
eye.click()
const on=eye.getAttribute('aria-pressed')==='true'
const folder=tree()?.cwd
if(!folder)return
if(on){ignoredOff.delete(folder);ignoredOn.add(folder)}
else{ignoredOff.add(folder);ignoredOn.delete(folder)}
writeSkinStoredText(win,IGNORED_ON,JSON.stringify([...ignoredOn]))
}
}]:[]),
{label:'File tree position',value:positions.find(([key])=>key===settings.treePosition)?.[1]||'Automatic',
sub:positions.map(([key,label])=>({label,checked:settings.treePosition===key,onSelect:()=>{settings.treePosition=key;applySettings()}}))},
'-',
{label:'Preview tabs',checked:settings.previewTabs,onSelect:toggleSetting('previewTabs')},
{label:'Auto save',checked:settings.autoSave,onSelect:toggleSetting('autoSave')},
{label:'Tab key indents',checked:settings.tabIndents,onSelect:toggleSetting('tabIndents')},
'-',
{label:'Word wrap',checked:settings.wordWrap,onSelect:toggleSetting('wordWrap')},
{label:'Indent guides',checked:settings.indentGuides,onSelect:toggleSetting('indentGuides')},
{label:'Show whitespace',checked:settings.showWhitespace,onSelect:toggleSetting('showWhitespace')},
{label:'Scroll past end',checked:settings.scrollPastEnd,onSelect:toggleSetting('scrollPastEnd')},
{label:'Tab size',value:String(settings.tabSize),
sub:[2,4,8].map(size=>({label:String(size),checked:settings.tabSize===size,onSelect:()=>{settings.tabSize=size;applySettings()}}))}
]
}
const browserNow=()=>[...doc.querySelectorAll('aside[data-preview-browser]')].find(node=>node.checkVisibility({visibilityProperty:true}))||null
const browserPress=(aside,label)=>aside?.querySelector(localizedLabels('button[aria-label="'+label+'"]'))?.click()
const browserGo=(aside,url)=>{
const input=aside?.querySelector(localizedLabels("input[aria-label='Address']"))
if(!input)return
input.focus()
Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value').set.call(input,url)
input.dispatchEvent(new win.Event('input',{bubbles:true}))
input.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}))
}
const viewports=[['responsive','Responsive'],['mobile','Mobile',390,844],['tablet','Tablet',820,1180],['desktop','Desktop',1280,800]]
const browserItems=()=>{
const aside=browserNow()
const webview=aside?.querySelector('webview')
let url=''
try{url=webview?.getURL?.()||''}catch{url=''}
url=url||aside?.querySelector(localizedLabels("input[aria-label='Address']"))?.value||''
const page=Boolean(url)&&url!=='about:blank'
const viewport=aside?.getAttribute('data-claude-viewport')||'responsive'
const popOut=aside?.querySelector(localizedLabels("button[aria-label='Pop out']"))
const popIn=aside?.querySelector(localizedLabels("button[aria-label='Pop in']"))
const devToolsOpen=aside?.querySelector(localizedLabels("button[aria-label='Hide preview DevTools']"))
const devToolsClosed=aside?.querySelector(localizedLabels("button[aria-label='Open preview DevTools']"))
return[
{label:'Open in browser',disabled:!page,onSelect:()=>{void win.hermesDesktop?.openExternal?.(url)}},
{label:'Copy link',disabled:!page,onSelect:()=>browserPress(aside,'Copy URL')},
{label:'Save screenshot',disabled:!page||typeof webview?.capturePage!=='function',onSelect:async()=>{
try{const image=await webview.capturePage();await win.hermesDesktop?.saveImageFromUrl?.(image.toDataURL())}catch{ /* the page went away */}
}},
{label:'Open HTML file…',disabled:!aside||typeof win.hermesDesktop?.selectPaths!=='function',onSelect:async()=>{
const paths=await win.hermesDesktop.selectPaths({title:'Open HTML file',multiple:false,filters:[{name:'HTML',extensions:['html','htm']},{name:'All files',extensions:['*']}]})
const file=Array.isArray(paths)?String(paths[0]||'').replace(/\\/g,'/'):''
if(file)browserGo(aside,'file:'+encodeURI(file.startsWith('//')?file:'///'+file.replace(/^\/+/,'')).replace(/[#?]/g,encodeURIComponent))
}},
'-',
{label:'Viewport',value:viewports.find(([key])=>key===viewport)?.[1]||'Responsive',disabled:!aside,
sub:viewports.map(([key,label,width,height])=>({label:width?label+'  '+width+' × '+height:label,checked:viewport===key,onSelect:()=>{
if(!width){aside.removeAttribute('data-claude-viewport');aside.style.removeProperty('--cs-viewport-width');aside.style.removeProperty('--cs-viewport-height');return}
aside.setAttribute('data-claude-viewport',key)
aside.style.setProperty('--cs-viewport-width',width+'px')
aside.style.setProperty('--cs-viewport-height',height+'px')
}}))},
'-',
{label:popIn?'Pop in':'Pop out',disabled:!(popIn||popOut),onSelect:()=>(popIn||popOut)?.click()},
{label:'DevTools',checked:Boolean(devToolsOpen),disabled:!(devToolsOpen||devToolsClosed),onSelect:()=>(devToolsOpen||devToolsClosed)?.click()}
]
}
const onMenu=event=>{
const anchor=event.detail
if(menu){const same=menuAnchor===anchor;closeMenu();if(same)return}
menu=buildMenu(event.type==='claude-terminal-menu'?terminalItems():event.type==='claude-browser-menu'?browserItems():menuItems(),false)
doc.body.append(menu)
anchor?.setAttribute?.('aria-expanded','true')
const box=anchor?.getBoundingClientRect?.()||{right:win.innerWidth-8,bottom:40}
menu.style.left=Math.max(8,Math.min(box.right-menu.offsetWidth,win.innerWidth-menu.offsetWidth-8))+'px'
menu.style.top=Math.round(box.bottom+6)+'px'
menuAnchor=anchor?.focus?anchor:null
if(anchor?.matches?.(':focus-visible'))menu.querySelector("[data-claude-menu-row]:not([aria-disabled='true'])")?.focus()
}
const onMenuOutside=event=>{
if(tabList&&!event.target?.closest?.('[data-claude-tab-list], [data-claude-tab-more]'))closeTabList()
if(!menu||event.target?.closest?.("[data-claude-files-menu], [data-claude-terminal-action='more']"))return
closeMenu()
}
const onMenuKey=event=>{
if(tabList&&event.key==='Escape'){event.preventDefault();event.stopPropagation();closeTabList();return}
if(!menu)return
if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeMenu();return}
const layer=submenu?.contains(doc.activeElement)?submenu:menu
if(!layer.contains(doc.activeElement)&&doc.activeElement!==menuAnchor)return
const rows=[...layer.querySelectorAll('[data-claude-menu-row]')].filter(row=>row.getAttribute('aria-disabled')!=='true')
const at=rows.indexOf(doc.activeElement)
const key=event.key
const go=row=>row?.focus()
if(key==='ArrowDown'||key==='ArrowUp')go(rows[at<0?(key==='ArrowDown'?0:rows.length-1):(at+(key==='ArrowDown'?1:-1)+rows.length)%rows.length])
else if(key==='Home'||key==='End')go(key==='Home'?rows[0]:rows[rows.length-1])
else if(at>=0&&rows[at].hasAttribute('aria-haspopup')&&(key==='ArrowRight'||key==='Enter'||key===' ')){
rows[at].click()
submenu?.querySelector("[data-claude-menu-row]:not([aria-disabled='true'])")?.focus()
}else if(at>=0&&(key==='Enter'||key===' '))rows[at].click()
else if(key==='ArrowLeft'&&layer===submenu){
const parent=menu.querySelector('[data-claude-menu-open]')
submenu.remove();submenu=null
parent?.removeAttribute('data-claude-menu-open')
parent?.focus()
}else return
event.preventDefault()
event.stopPropagation()
}
const onRefresh=event=>{if(event.target?.closest?.(localizedLabels("[data-claude-files-header] button[aria-label='Refresh tree']")))index=null}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [data-tree-group='grp-sessions'] *, [contenteditable='true'], textarea",schedule,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','disabled','data-claude-file-name']})
observer.observe(root,{attributes:true,attributeFilter:['data-claude-files-view']})
doc.addEventListener('click',onTreeClick,true)
doc.addEventListener('click',onSourceClick,true)
doc.addEventListener('click',onResultClick)
doc.addEventListener('click',onRefresh,true)
doc.addEventListener('dblclick',onDoubleClick,true)
doc.addEventListener('keydown',onKeyDown,true)
doc.addEventListener('keydown',onMenuKey,true)
doc.addEventListener('focusout',onFocusOut,true)
doc.addEventListener('click',onTabClose,true)
doc.addEventListener('pointerdown',onMenuOutside,true)
root.addEventListener('claude-tree-search',onSearch)
root.addEventListener('claude-files-menu',onMenu)
root.addEventListener('claude-terminal-menu',onMenu)
root.addEventListener('claude-browser-menu',onMenu)
const onStoredSettingsChanged=event=>{
const key=event?.detail?.key
if(key===CLAUDE_FILES_SETTINGS_KEY){
let stored={}
try{stored=JSON.parse(readSkinStoredText(win,CLAUDE_FILES_SETTINGS_KEY)||'{}')||{}}catch{stored={}}
Object.assign(settings,CLAUDE_FILES_DEFAULTS,stored)
applySettings()
}else if(key===CLAUDE_TERMINAL_SETTINGS_KEY){
let stored={}
try{stored=JSON.parse(readSkinStoredText(win,CLAUDE_TERMINAL_SETTINGS_KEY)||'{}')||{}}catch{stored={}}
Object.assign(terminalSettings,CLAUDE_TERMINAL_DEFAULTS,stored)
applyTerminals()
}
}
win.addEventListener(skinSettingsChangedEvent(),onStoredSettingsChanged)
const stopLanguage=onSkinLanguageChange(win,()=>{
closeMenu()
for(const input of doc.querySelectorAll('[data-claude-tree-filter] > input')){
input.placeholder=skinText('Filter files…')
input.setAttribute('aria-label',skinText('Filter files'))
}
})
applySettings()
place()
return()=>{
win.removeEventListener(skinSettingsChangedEvent(),onStoredSettingsChanged)
stopLanguage()
closeMenu()
closeTabList()
resizer?.disconnect()
doc.querySelectorAll('[data-claude-tab-more]').forEach(node=>node.remove())
doc.querySelectorAll('[data-claude-tab-overflow]').forEach(node=>node.removeAttribute('data-claude-tab-overflow'))
doc.querySelectorAll('[data-claude-tab-tight]').forEach(node=>node.removeAttribute('data-claude-tab-tight'))
root.style.removeProperty('--cs-tree-span')
for(const entry of editors.values()){try{entry.view.dispatch({effects:entry.compartment.reconfigure([])})}catch{ /* gone */}}
editors.clear()
doc.removeEventListener('keydown',onMenuKey,true)
doc.removeEventListener('focusout',onFocusOut,true)
doc.removeEventListener('click',onTabClose,true)
doc.removeEventListener('pointerdown',onMenuOutside,true)
root.removeEventListener('claude-files-menu',onMenu)
root.removeEventListener('claude-browser-menu',onMenu)
root.removeEventListener('claude-terminal-menu',onMenu)
for(const term of terminals.values()){try{term.__claudeCopy?.dispose?.();delete term.__claudeCopy;Object.assign(term.options,term.__claudeOriginal||{});delete term.__claudeOriginal}catch{ /* gone */}}
terminals.clear()
for(const name of['data-claude-tree-left','data-claude-autosave','data-claude-scroll-past-end'])root.removeAttribute(name)
root.style.removeProperty('--cs-tab-size')
disposed=true
observer.disconnect()
doc.removeEventListener('click',onTreeClick,true)
doc.removeEventListener('click',onSourceClick,true)
doc.removeEventListener('click',onResultClick)
doc.removeEventListener('click',onRefresh,true)
doc.removeEventListener('dblclick',onDoubleClick,true)
doc.removeEventListener('keydown',onKeyDown,true)
root.removeEventListener('claude-tree-search',onSearch)
if(frame)win.cancelAnimationFrame(frame)
if(resultsFrame)win.clearTimeout(resultsFrame)
doc.querySelectorAll('[data-claude-tree-filter], [data-claude-tree-results], [data-claude-edit-done]').forEach(node=>node.remove())
doc.querySelectorAll('[data-claude-preview-tab]').forEach(node=>node.removeAttribute('data-claude-preview-tab'))
doc.querySelectorAll('[data-claude-edit]').forEach(node=>{delete node.dataset.claudeEdit})
const folder=tree()?.cwd
const eye=folder&&ignoredOn.has(folder)&&doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host]) [class*='group/project-header'] > button[aria-pressed='true']:has(.codicon-eye)")
if(eye){
eye.click()
ignoredOn.delete(folder)
writeSkinStoredText(win,IGNORED_ON,JSON.stringify([...ignoredOn]))
}
const giveBack=(node,name,value)=>{if(value)node.setAttribute(name,value);else node.removeAttribute(name)}
doc.querySelectorAll('[data-claude-native-title]').forEach(node=>{giveBack(node,'title',node.dataset.claudeNativeTitle);delete node.dataset.claudeNativeTitle})
doc.querySelectorAll('[data-claude-native-label]').forEach(node=>{giveBack(node,'aria-label',node.dataset.claudeNativeLabel);delete node.dataset.claudeNativeLabel})
root.removeAttribute(FILTERING)
}
}
const CLAUDE_CHANGES_SETTINGS_KEY='claude-chat-look.changes-settings'
const CLAUDE_CHANGES_DEFAULTS={showFiles:true,listPosition:'auto',listWidth:240,groupByFolder:false,separateGenerated:false,sideBySide:false,wordWrap:true,highlightWords:true,hideWhitespace:false,hermesView:false,bases:{}}
const CLAUDE_CHANGES_ICONS={
chevron:'<path d="M6.25 3.75 10.5 8l-4.25 4.25"/>',
caretDown:'<path d="M4 6h8l-4 4.5z" fill="currentColor" stroke="none"/>',
caretRight:'<path d="M6 4v8l4.5-4z" fill="currentColor" stroke="none"/>',
fold:'<path d="M3.47 5.47a.75.75 0 0 1 1.06 0L8 8.94l3.47-3.47a.75.75 0 1 1 1.06 1.06l-4 4a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 0 1 0-1.06" fill="currentColor" stroke="none"/>',
arrow:'<path d="M2.5 8h11M9.5 4l4 4-4 4"/>',
check:'<path d="M3.5 8.25 6.5 11.25 12.5 4.75"/>',
search:'<circle cx="7" cy="7" r="4.25"/><path d="M10.25 10.25 13.25 13.25"/>',
list:'<path d="M6.25 4.5h6.5M6.25 8h6.5M6.25 11.5h6.5"/><circle cx="3.5" cy="4.5" r=".9" fill="currentColor" stroke="none"/><circle cx="3.5" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="3.5" cy="11.5" r=".9" fill="currentColor" stroke="none"/>',
more:'<circle cx="8" cy="3.75" r=".95" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r=".95" fill="currentColor" stroke="none"/><circle cx="8" cy="12.25" r=".95" fill="currentColor" stroke="none"/>',
expand:'<path d="M9.5 2.75h3.75V6.5M13.25 2.75 9.25 6.75M6.5 13.25H2.75V9.5M2.75 13.25l4-4"/>',
collapse:'<path d="M13.25 2.75l-4 4M9.25 3.5v3.25h3.25M2.75 13.25l4-4M6.75 12.5V9.25H3.5"/>',
close:'<path d="M4 4l8 8M12 4l-8 8"/>',
open:'<path d="M5.5 10.5 10.5 5.5M6.25 5.5h4.25v4.25"/>',
image:'<rect x="2.75" y="3.25" width="10.5" height="9.5" rx="1.5"/><circle cx="6" cy="6.5" r="1"/><path d="m3.5 11.5 3.25-3 2 1.75 1.75-1.5 2.25 2"/>',
warning:'<path d="M8 2.75 14.25 13.25H1.75z"/><path d="M8 6.75v3"/><circle cx="8" cy="11.4" r=".7" fill="currentColor" stroke="none"/>'
}
const CLAUDE_IMAGE_FILE=/\.(png|jpe?g|gif|webp|bmp|ico|svg|avif)$/i
const CLAUDE_GENERATED_FILE=/(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|Cargo\.lock|Gemfile\.lock|Podfile\.lock|composer\.lock|poetry\.lock|uv\.lock|Pipfile\.lock|go\.sum|flake\.lock|pubspec\.lock|mix\.lock|packages\.lock\.json)$|(^|\/)(__generated__|generated|gen)\/|[._]gen(erated)?\.[^/]+$|\.pb\.(go|h|cc|ts|js)$|\.pb\.gw\.go$|_pb2(_grpc)?\.pyi?$|_pb\.(d\.ts|js|ts)$|\.g\.dart$|\.[Dd]esigner\.cs$|\.min\.(js|css)$|\.(js|css)\.map$|(^|\/)(\.next|\.nuxt|\.svelte-kit|\.parcel-cache|__pycache__)\/|\.(pyc|tsbuildinfo)$|^dist\//
const CLAUDE_BUILD_FILE=/(^|\/)BUILD(\.bazel)?$|(^|\/)WORKSPACE(\.bazel|\.bzlmod)?$|(^|\/)MODULE\.bazel(\.lock)?$|\.bzl$/
const CLAUDE_TEST_FILE=/(^|\/)__(tests|snapshots)__\/|[._](test|spec)\.[^/]+$|(^|\/)test_[^/]*\.py$|\.snap$|\.stories\.[jt]sx?$|(^|\/)conftest\.py$|Tests?\.(swift|kt|java)$|_unittest\.(cc|cpp)$|(^|\/|_)tests\.rs$|(^|\/)(tests?|testdata|spec|__Snapshots__|e2e([-_]tests?)?)\/|(^|\/)[^/]+[-_]tests\//
function installClaudeChanges({state,document:doc=globalThis.document,window:win=globalThis.window}={}){
const root=doc.documentElement
let frame=0,disposed=false
const settings=(()=>{
let stored={}
try{stored=JSON.parse(readSkinStoredText(win,CLAUDE_CHANGES_SETTINGS_KEY)||'{}')||{}}catch{stored={}}
return{...CLAUDE_CHANGES_DEFAULTS,...stored,bases:{...(stored.bases||{})}}
})()
const saveSettings=()=>writeSkinStoredText(win,CLAUDE_CHANGES_SETTINGS_KEY,JSON.stringify(settings))
const glyph=name=>claudeGlyph(doc,CLAUDE_CHANGES_ICONS[name])
const el=(tag,attrs={},...children)=>{
const node=doc.createElement(tag)
for(const[name,value]of Object.entries(attrs)){
if(value===undefined||value===null||value===false)continue
if(name==='text')node.textContent=value
else if(name.startsWith('on'))node.addEventListener(name.slice(2),value)
else node.setAttribute(name,value===true?'':value)
}
node.append(...children.filter(child=>child!==null&&child!==undefined&&child!==false))
return node
}
const button=(name,english,onClick,attrs={})=>{
const label=skinText(english)
const node=el('button',{type:'button','data-claude-changes-action':name,'aria-label':label,title:label,...attrs},glyph(name))
node.addEventListener('pointerdown',event=>event.stopPropagation())
node.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();onClick(node,event)})
return node
}
const remoteApi=(endpoint,params)=>{
const query=new URLSearchParams()
for(const[name,value]of Object.entries(params))if(value!==null&&value!==undefined)query.set(name,String(value))
return win.hermesDesktop.api({path:'/api/git/'+endpoint+'?'+query})
}
const providers=new Map()
const providerFor=cwd=>{
if(!providers.has(cwd))providers.set(cwd,probe(cwd).then(provider=>{if(!provider)providers.delete(cwd);return provider}))
return providers.get(cwd)
}
const probe=async cwd=>{
const bridge=win.hermesDesktop
let provider=null
if(bridge?.api){
try{
const first=await remoteApi('status',{path:cwd})
provider={
first,
status:path=>remoteApi('status',{path}),
bases:async path=>(await remoteApi('base-branches',{path}))?.branches||[],
worktrees:async path=>(await remoteApi('worktrees',{path}))?.worktrees||[],
list:(path,scope,base)=>remoteApi('review/list',{path,scope,base}),
diff:async(path,file,scope,base,staged)=>(await remoteApi('review/diff',{path,file,scope,base,staged}))?.diff||''
}
}catch{provider=null}
}
if(!provider&&bridge?.git?.review){
const git=bridge.git
provider={
status:path=>git.repoStatus(path),
bases:async path=>(await git.baseBranchList(path))||[],
worktrees:async path=>(await git.worktreeList?.(path))||[],
list:(path,scope,base)=>git.review.list(path,scope,base),
diff:async(path,file,scope,base,staged)=>(await git.review.diff(path,file,scope,base,staged))||''
}
}
return provider
}
const cwdNow=()=>{try{return String(state?.cwd?.get?.()||'')}catch{return ''}}
const baseLabel=name=>String(name||'').replace(/^origin\//,'')
let data={cwd:'',repo:'',status:null,bases:[],basesFailed:false,files:[],base:null,ref:null,large:false,loading:false,error:''}
let mode='all'
const diffs=new Map()
const collapsed=new Map()
const closedFolders=new Set()
const openSections=new Map()
let selected='',loadSeq=0,busy=0,polls=0,signature=''
const LARGE_DIFF=10000
const defaultName=()=>data.bases.find(branch=>branch.isDefault)?.name||data.bases.find(branch=>baseLabel(branch.name)===data.status?.defaultBranch)?.name||data.status?.defaultBranch||null
const customBase=()=>{const chosen=settings.bases[data.repo];return chosen&&data.bases.some(branch=>branch.name===chosen)?chosen:null}
const countsKey=file=>file.path+':'+file.added+':'+file.removed+':'+(file.status||'')
const load=async({quiet=false}={})=>{
const cwd=cwdNow()
const seq=++loadSeq
busy=Date.now()
if(!quiet){data={...data,loading:true,error:''};if(!data.files.length)render();else schedule()}
const none={cwd,repo:'',status:null,bases:[],basesFailed:false,files:[],base:null,ref:null,large:false,loading:false,error:''}
try{
const provider=cwd?await providerFor(cwd):null
if(seq!==loadSeq)return
if(!provider){data=none;signature='';render();return}
let basesFailed=false
const more=()=>Promise.all([provider.bases(cwd).catch(()=>{basesFailed=true;return[]}),provider.worktrees(cwd).catch(()=>[])])
const both=quiet?null:more()
const status=provider.first||await provider.status(cwd)
provider.first=null
if(seq!==loadSeq)return
if(!status){data=none;signature='';render();return}
const was=data
const[bases,worktrees]=await(both||(was.cwd===cwd&&was.status&&was.status.branch===status.branch&&!was.basesFailed&&++polls%10?[was.bases]:more()))
const norm=path=>String(path||'').replace(/\\/g,'/').replace(/\/+$/,'')
const repo=worktrees?worktrees.map(tree=>norm(tree.path)).filter(path=>path&&(norm(cwd)===path||norm(cwd).startsWith(path+'/'))).sort((a,b)=>b.length-a.length)[0]||norm(cwd):was.repo
data={...data,cwd,repo,status,bases,basesFailed}
let base=null,ref=null
if(mode==='all'){
const custom=customBase()
if(custom)base=ref=custom
else{ref=(await provider.list(cwd,'branch',null).catch(()=>null))?.base||null;base=ref?defaultName():null}
}
let via='lastTurn'
let files=(await provider.list(cwd,'lastTurn',ref||'HEAD').catch(()=>null))?.files||[]
if(!files.length&&!ref){
const fresh=(await provider.list(cwd,'uncommitted',null).catch(()=>null))?.files||[]
if(fresh.length){files=fresh;via='uncommitted'}
}
if(seq!==loadSeq)return
files=files.map(file=>({...file,via})).sort((a,b)=>a.path.localeCompare(b.path))
const scope=mode+'#'+(ref||'HEAD')+'#'+(status.branch||'')
const next=files.map(countsKey).join('|')+'#'+scope
const changed=next!==signature||was.loading||Boolean(was.error)
if(next!==signature){
if(!signature.endsWith('#'+scope))diffs.clear()
signature=next
}
const large=files.reduce((sum,file)=>sum+(file.added||0)+(file.removed||0),0)>LARGE_DIFF
data={...data,files,base,ref:ref||'HEAD',large,loading:false,error:''}
refreshDiffs()
if(changed)render()
}catch(error){
if(seq!==loadSeq)return
if(quiet&&data.files.length){data={...data,loading:false};return}
data={...none,error:String(error?.message||error)}
signature=''
render()
}finally{if(seq===loadSeq)busy=0}
}
const readDiff=async file=>{
const provider=await providerFor(data.cwd)
const fresh=file.via==='uncommitted'||file.status==='?'
return provider.diff(data.cwd,file.path,fresh?'uncommitted':'lastTurn',fresh?null:data.ref,false)
}
const fetchDiff=async file=>{
const known=diffs.get(file.path)
if(known){if(known.stale){known.stale=false;reread(file,known)}return}
const entry={text:null,loading:true}
diffs.set(file.path,entry)
try{
entry.text=await readDiff(file)
}catch(error){
entry.text=''
entry.error=String(error?.message||error)
}
entry.loading=false
if(diffs.get(file.path)===entry)renderDiff(file.path)
}
const visible=new Set()
const reread=(file,entry)=>readDiff(file).then(text=>{
if(diffs.get(file.path)!==entry||text===entry.text)return
diffs.set(file.path,{text,loading:false})
renderDiff(file.path)
},()=>{})
const refreshDiffs=()=>{
for(const[path,entry]of diffs){
if(entry.loading)continue
const file=data.files.find(item=>item.path===path)
if(!file)diffs.delete(path)
else if(!visible.has(path)||isCollapsed(file))entry.stale=true
else reread(file,entry)
}
}
const parseDiff=text=>{
const rows=[]
let oldLine=0,newLine=0,binary=false,header=true
const lines=String(text||'').split('\n')
if(lines[lines.length-1]==='')lines.pop()
for(const line of lines){
if(line.startsWith('diff --git')){header=true;continue}
if(line.startsWith('@@')){
const match=line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/)
if(match){oldLine=Number(match[1]);newLine=Number(match[2]);rows.push({kind:'hunk',oldLine,newLine,text:line});header=false}
continue
}
if(/^Binary files /.test(line)||/^GIT binary patch/.test(line)){binary=true;continue}
if(!rows.length||/^\\ No newline/.test(line)||(header&&/^(index |--- |\+\+\+ |new file mode|deleted file mode|old mode|new mode|similarity index|rename (from|to))/.test(line)))continue
if(line.startsWith('+'))rows.push({kind:'add',newLine:newLine++,text:line.slice(1)})
else if(line.startsWith('-'))rows.push({kind:'del',oldLine:oldLine++,text:line.slice(1)})
else if(line.startsWith(' ')||line==='')rows.push({kind:'ctx',oldLine:oldLine++,newLine:newLine++,text:line.slice(1)})
}
return{rows,binary}
}
const chipsOf=text=>{
const chips=[]
const head=String(text||'').split(/\n@@/)[0]
if(/^(Binary files |GIT binary patch)/m.test(text||''))chips.push(skinText('Binary file'))
if(/^old mode 100644$/m.test(head)&&/^new mode 100755$/m.test(head))chips.push(skinText('Made executable'))
if(/^old mode 100755$/m.test(head)&&/^new mode 100644$/m.test(head))chips.push(skinText('No longer executable'))
const renamed=head.match(/^rename from (.+)$/m)?.[1]
if(renamed)chips.push(skinText('Renamed from {0}',renamed))
return chips
}
const pairRuns=rows=>{
const out=[]
for(let at=0;at<rows.length;){
if(rows[at].kind!=='del'&&rows[at].kind!=='add'){out.push({row:rows[at]});at++;continue}
const dels=[],adds=[]
while(at<rows.length&&rows[at].kind==='del')dels.push(rows[at++])
while(at<rows.length&&rows[at].kind==='add')adds.push(rows[at++])
out.push({dels,adds})
}
return out
}
const tokens=text=>text.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu)||[]
const changedTokens=(a,b)=>{
const x=tokens(a),y=tokens(b)
if(x.length*y.length>40000)return null
const table=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1))
for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)table[i][j]=x[i]===y[j]?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1])
const markA=new Array(x.length).fill(true),markB=new Array(y.length).fill(true)
for(let i=0,j=0;i<x.length&&j<y.length;){
if(x[i]===y[j]){markA[i]=markB[j]=false;i++;j++}else if(table[i+1][j]>=table[i][j+1])i++;else j++
}
const join=(list,marks)=>list.map((token,at)=>[token,Boolean(marks[at]||(token.trim()===''&&marks[at-1]&&marks[at+1]))])
return{a:join(x,markA),b:join(y,markB)}
}
const codeCell=(text,marks)=>{
const cell=el('span',{'data-claude-diff-code':''})
if(!marks)cell.textContent=text||' '
else for(const[token,changed]of marks)cell.append(changed?el('mark',{text:token}):doc.createTextNode(token))
if(!text)cell.textContent=' '
return cell
}
const sameIgnoringSpace=(a,b)=>a.replace(/\s+/g,'')===b.replace(/\s+/g,'')
const SPLIT_MIN=640
const canSplit=()=>!diffsPane||!diffsPane.clientWidth||diffsPane.clientWidth>=SPLIT_MIN
const splitNow=()=>Boolean(settings.sideBySide)&&canSplit()
const diffBody=(file,entry)=>{
const{rows,binary}=parseDiff(entry.text)
const image=CLAUDE_IMAGE_FILE.test(file.path)
if(binary&&!image)return null
if(image||!rows.length){
return el('div',{'data-claude-diff-note':''},
el('span',{text:skinText(entry.error?'Could not load this diff.':image?'Image file':'No text changes')}),
image?el('button',{type:'button','data-claude-diff-link':'',text:skinText('View image'),onclick:()=>openFile(file)}):null)
}
const split=splitNow()
const table=el('div',{'data-claude-diff-table':split?'split':'unified'})
const number=value=>el('span',{'data-claude-diff-num':'',text:value===undefined?'':String(value)})
const unifiedRow=(kind,row,marks)=>el('div',{'data-claude-diff-row':kind},number(kind==='del'?row.oldLine:row.newLine),el('span',{'data-claude-diff-sign':'',text:kind==='add'?'+':kind==='del'?'−':''}),codeCell(row.text,marks))
const splitSide=(kind,row,marks)=>{
const num=number(row?(kind==='add'?row.newLine:row.oldLine):undefined)
if(row&&kind!=='ctx')num.setAttribute('data-claude-diff-num',kind)
return[num,el('span',{'data-claude-diff-side':row?kind:'none'},row?codeCell(row.text,marks):codeCell(''))]
}
let changes=0
for(const part of pairRuns(rows)){
if(part.row){
const row=part.row
if(row.kind==='hunk'){if(table.childElementCount||row.oldLine>1||row.newLine>1)table.append(el('div',{'data-claude-diff-row':'hunk','aria-hidden':'true'}));continue}
if(split)table.append(el('div',{'data-claude-diff-row':'ctx'},...splitSide('ctx',{...row,newLine:row.oldLine}),...splitSide('ctx',{...row,oldLine:row.newLine})))
else table.append(unifiedRow('ctx',row))
continue
}
const count=Math.max(part.dels.length,part.adds.length)
const pairMarks=[]
for(let at=0;at<count;at++){
const del=part.dels[at],add=part.adds[at]
if(settings.hideWhitespace&&del&&add&&sameIgnoringSpace(del.text,add.text)){
const row={oldLine:del.oldLine,newLine:add.newLine,text:add.text}
table.append(split?el('div',{'data-claude-diff-row':'ctx'},...splitSide('ctx',{oldLine:del.oldLine,text:del.text}),...splitSide('ctx',{oldLine:add.newLine,text:add.text})):unifiedRow('ctx',row))
continue
}
changes++
const marks=pairMarks[at]=settings.highlightWords&&del&&add?changedTokens(del.text,add.text):null
if(split)table.append(el('div',{'data-claude-diff-row':'pair'},...splitSide('del',del,marks?.a),...splitSide('add',add,marks?.b)))
else{
if(del&&at<part.dels.length)table.append(unifiedRow('del',del,marks?.a))
}
}
if(!split){
for(let at=0;at<part.adds.length;at++){
const del=part.dels[at],add=part.adds[at]
if(settings.hideWhitespace&&del&&sameIgnoringSpace(del.text,add.text))continue
table.append(unifiedRow('add',add,pairMarks[at]?.b))
}
}
}
table.whitespaceOnly=settings.hideWhitespace&&!changes
const widest=rows.reduce((most,row)=>Math.max(most,row.oldLine||0,row.newLine||0),0)
table.style.setProperty('--cs-ln-width',String(widest).length+'ch')
return table
}
const SECTIONS=[['test','Test files'],['build','Build files'],['generated','Generated files']]
const kindOf=path=>CLAUDE_GENERATED_FILE.test(path)?'generated':CLAUDE_BUILD_FILE.test(path)?'build':CLAUDE_TEST_FILE.test(path)?'test':'source'
const treeOf=files=>{
const top=[],dirs=new Map([['',top]])
for(const file of files){
const parts=file.path.split('/'),name=parts.pop()
let at='',into=top
for(const part of parts){
const path=at?at+'/'+part:part
let children=dirs.get(path)
if(!children){children=[];dirs.set(path,children);into.push({kind:'dir',name:part,path,children})}
at=path
into=children
}
into.push({kind:'file',name,path:file.path,file})
}
const join=nodes=>nodes.map(node=>{
if(node.kind!=='dir')return node
const children=join(node.children)
if(children.length===1&&children[0].kind==='dir')return{...children[0],name:node.name+'/'+children[0].name}
return{...node,children}
})
return join(top)
}
const flatten=nodes=>nodes.flatMap(node=>node.kind==='dir'?flatten(node.children):[node.file])
const groups=()=>{
const files=data.files.slice()
const split=settings.separateGenerated
?[{kind:'source',files:files.filter(file=>kindOf(file.path)==='source')},...SECTIONS.map(([kind,title])=>({kind,title:skinText(title),files:files.filter(file=>kindOf(file.path)===kind)}))]
:[{kind:'source',files}]
return split.filter(group=>group.files.length).map(group=>{
const nodes=settings.groupByFolder?treeOf(group.files):group.files.map(file=>({kind:'file',name:nameOf(file.path),path:file.path,file}))
return{...group,nodes,files:flatten(nodes)}
})
}
const nameOf=path=>path.split('/').pop()
const dirOf=path=>path.split('/').slice(0,-1).join('/')
const isCollapsed=file=>collapsed.has(file.path)?collapsed.get(file.path):data.large||CLAUDE_IMAGE_FILE.test(file.path)||(file.added+file.removed)>1500
const counts=file=>el('span',{'data-claude-diff-counts':''},el('span',{'data-claude-diff-added':'',text:'+'+(file.added||0)}),el('span',{'data-claude-diff-removed':'',text:'−'+(file.removed||0)}))
const lit=(text,from,hits)=>{
const out=el('span',{})
if(!hits?.size){out.textContent=text;return[...out.childNodes]}
let run=''
for(let at=0;at<text.length;at++){
if(hits.has(from+at)){if(run)out.append(run);run='';out.append(el('b',{'data-lit':'',text:text[at]}))}else run+=text[at]
}
if(run)out.append(run)
return[...out.childNodes]
}
const fileLabel=(file,{dir=true,hits=null}={})=>{
const folder=dirOf(file.path)
return[el('span',{'data-claude-result-icon':''}),
el('span',{'data-claude-diff-label':''},
el('span',{'data-claude-diff-name':''},...lit(nameOf(file.path),folder?folder.length+1:0,hits)),
dir&&folder?el('span',{'data-claude-diff-dir':''},...lit(folder,0,hits)):null)]
}
const absPath=file=>(data.repo||data.cwd).replace(/\/+$/,'')+'/'+file.path
const openFile=file=>{claudeOpenFileInFiles(doc,win,absPath(file))}
const LIST={DEFAULT:240,MIN:160,MAX:640}
let narrow=false,split=null,sizer=null
const filesShown=()=>!narrow&&Boolean(settings.showFiles)
const toggleFiles=()=>{
if(narrow)return
settings.showFiles=!settings.showFiles
saveSettings()
applyLayout()
}
const listWidth=()=>Math.max(LIST.MIN,Math.min(LIST.MAX,Number(settings.listWidth)||LIST.DEFAULT))
const applyLayout=()=>{
if(!card)return
const width=body?.getBoundingClientRect().width||0
if(width)narrow=width<LIST.DEFAULT+160
setAttributeIfChanged(card,'data-claude-changes-files',filesShown()?'shown':'hidden')
card.style.setProperty('--cs-changes-list-width',listWidth()+'px')
const listButton=header?.querySelector("[data-claude-changes-action='list']")
if(listButton){
setAttributeIfChanged(listButton,'aria-pressed',filesShown()?'true':'false')
const label=skinText(filesShown()?'Hide files':'Show files')
setAttributeIfChanged(listButton,'aria-label',label)
setAttributeIfChanged(listButton,'title',label)
if(listButton.hidden!==narrow)listButton.hidden=narrow
}
scopeTitle()
clipDirs()
const now=splitNow()
if(split!==null&&now!==split&&data.files.length){split=now;for(const path of sections.keys())renderDiff(path)}
split=now
}
const scopeTitle=()=>{
if(!scopeButton)return
const cut=[...scopeButton.querySelectorAll(':scope > span')].some(span=>span.scrollWidth>span.clientWidth)
const label=scopeButton.dataset.label||''
if(cut)setAttributeIfChanged(scopeButton,'title',label);else scopeButton.removeAttribute('title')
}
const clipDirs=()=>{
if(!listPane||!filesShown())return
for(const dir of listPane.querySelectorAll('[data-claude-diff-dir]')){
const clipped=dir.scrollWidth>dir.clientWidth&&dir.clientWidth<60
if(dir.hasAttribute('data-clipped')!==clipped)dir.toggleAttribute('data-clipped',clipped)
}
}
const startResize=event=>{
if(event.button!==0)return
event.preventDefault()
event.stopPropagation()
const handle=event.currentTarget
handle.setPointerCapture?.(event.pointerId)
const left=card.getAttribute('data-claude-changes-position')==='left'
const move=moved=>{
const box=body.getBoundingClientRect()
const width=left?moved.clientX-box.left:box.right-moved.clientX
settings.listWidth=Math.round(Math.max(LIST.MIN,Math.min(LIST.MAX,box.width-160,width)))
card.style.setProperty('--cs-changes-list-width',settings.listWidth+'px')
}
const end=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);saveSettings();applyLayout()}
handle.addEventListener('pointermove',move)
handle.addEventListener('pointerup',end)
handle.addEventListener('pointercancel',end)
}
let card=null,header=null,title=null,scopeButton=null,body=null,diffsPane=null,listPane=null,emptyNote=null,observer=null
let scrollAfterRebuild=0
const sections=new Map()
const build=host=>{
sizer?.disconnect()
observer?.disconnect()
visible.clear()
sections.clear()
card=el('div',{'data-claude-changes':''})
header=el('div',{'data-claude-changes-header':''})
scopeButton=el('button',{type:'button','data-claude-changes-scope':'','aria-haspopup':'menu','aria-expanded':'false',onclick:event=>{event.stopPropagation();openScopeMenu(scopeButton)}})
scopeButton.addEventListener('pointerdown',event=>event.stopPropagation())
title=el('span',{'data-claude-changes-title':'',text:skinText('details-changes')})
const tools=el('span',{'data-claude-changes-tools':''},
button('search','Go to file',openSearch),
button('more','More actions',openMoreMenu,{'aria-haspopup':'menu','aria-expanded':'false'}),
button('expand',skinText('Expand Changes'),()=>{
const on=root.getAttribute('data-claude-expanded')==='changes'
on?root.removeAttribute('data-claude-expanded'):root.setAttribute('data-claude-expanded','changes')
paint()
}),
button('close','Close Changes',()=>{if(root.getAttribute('data-claude-expanded')==='changes')root.removeAttribute('data-claude-expanded');doc.querySelector("[data-claude-pane-tool='diff']")?.click()}))
header.append(button('list','Show files',()=>toggleFiles()),title,scopeButton,tools)
diffsPane=el('div',{'data-claude-changes-diffs':''})
listPane=el('div',{'data-claude-changes-list':'',role:'tree',tabindex:'0','aria-label':skinText('Changed files')})
listPane.addEventListener('keydown',onTreeKey)
listPane.addEventListener('contextmenu',onRowMenu)
diffsPane.addEventListener('contextmenu',onRowMenu)
const handle=el('div',{'data-claude-changes-resize':'',role:'separator','aria-orientation':'vertical','aria-label':skinText('Resize file list')})
handle.addEventListener('pointerdown',startResize)
emptyNote=el('div',{'data-claude-changes-empty':''})
body=el('div',{'data-claude-changes-body':''},diffsPane,handle,listPane,emptyNote)
card.append(header,body)
host.prepend(card)
let shown=null
sizer=win.ResizeObserver?new win.ResizeObserver(()=>{const width=card?.offsetWidth||0;if(width&&shown===0)tick();shown=width;applyLayout()}):null
sizer?.observe(card)
observer=win.IntersectionObserver?new win.IntersectionObserver(entries=>{
for(const entry of entries){
if(!entry.isIntersecting){visible.delete(entry.target.dataset.path);continue}
visible.add(entry.target.dataset.path)
const file=data.files.find(item=>item.path===entry.target.dataset.path)
if(file&&!isCollapsed(file))fetchDiff(file)
}
},{root:diffsPane,rootMargin:'400px 0px'}):null
diffsPane.addEventListener('scroll',()=>syncSelectedFromScroll(),{passive:true})
}
const applyView=()=>{
const host=card?.parentElement
if(!host)return
const hermes=Boolean(settings.hermesView)
if(host.hasAttribute('data-claude-changes-host')===hermes)host.toggleAttribute('data-claude-changes-host',!hermes)
if(host.hasAttribute('data-claude-changes-hermes')!==hermes)host.toggleAttribute('data-claude-changes-hermes',hermes)
setAttributeIfChanged(card,'data-claude-changes-view',hermes?'hermes':'claude')
}
const setHermesView=on=>{
settings.hermesView=on
saveSettings()
if(on&&root.getAttribute('data-claude-expanded')==='changes')root.removeAttribute('data-claude-expanded')
applyView()
if(on)render();else load()
}
const syncSelectedFromScroll=()=>{
const top=diffsPane.getBoundingClientRect().top
let current=''
for(const[path,section]of sections)if(section.getBoundingClientRect().top-top<=8)current=path
if(current&&current!==selected){selected=current;markSelected()}
}
const markSelected=()=>{
for(const row of listPane.querySelectorAll('[data-claude-changes-row]')){
if(row.dataset.path===selected)setAttributeIfChanged(row,'aria-current','true');else row.removeAttribute('aria-current')
}
}
const renderDiff=path=>{
const section=sections.get(path)
const file=data.files.find(item=>item.path===path)
if(!section||!file)return
const bodyNode=section.querySelector(':scope > [data-claude-diff-body]')
const entry=diffs.get(path)
const ready=entry&&!entry.loading
const table=ready?diffBody(file,entry):null
bodyNode.replaceChildren(...(!ready?[el('div',{'data-claude-diff-note':'',text:skinText('Loading…')})]:table?[table]:[]))
const chips=section.querySelector('[data-claude-diff-chips]')
if(chips&&ready)chips.replaceChildren(...[...chipsOf(entry.text),...(table?.whitespaceOnly?[skinText('Whitespace only')]:[])].map(text=>el('span',{'data-claude-diff-chip':'',text})))
}
const toggleFile=(file,open)=>{
collapsed.set(file.path,!open)
const section=sections.get(file.path)
section?.setAttribute('aria-expanded',open?'true':'false')
section?.querySelector('[data-claude-diff-head]')?.setAttribute('aria-expanded',open?'true':'false')
if(open){fetchDiff(file);renderDiff(file.path)}
}
const emptyState=()=>{
if(data.loading&&!data.files.length)return[el('span',{'data-claude-changes-spinner':'',role:'status','aria-label':skinText('Loading changes')})]
if(data.error){
return[glyph('warning'),el('p',{text:skinText('Couldn’t load the changes')}),
el('button',{type:'button','data-claude-changes-retry':'',text:skinText('Try again'),onclick:()=>{signature='';load()}})]
}
if(!data.status)return[el('p',{text:skinText('Changes need a Git repository')}),el('p',{text:skinText('None was found for this session, or its folder couldn’t be reached.')})]
return[el('p',{text:skinText(mode==='uncommitted'?'No uncommitted changes':'No changes to show')})]
}
const paint=()=>{
card.toggleAttribute('data-claude-changes-has-files',data.files.length>0)
setAttributeIfChanged(card,'data-claude-changes-position',settings.listPosition==='left'?'left':'right')
setAttributeIfChanged(card,'data-claude-changes-wrap',settings.wordWrap?'on':'off')
const expand=header.querySelector("[data-claude-changes-action='expand']")
const expanded=root.getAttribute('data-claude-expanded')==='changes'
expand.replaceChildren(glyph(expanded?'collapse':'expand'))
expand.setAttribute('aria-label',skinText(expanded?'Restore Changes':'Expand Changes'))
expand.title=expand.getAttribute('aria-label')
}
const render=()=>{
if(!card)return
const base=baseLabel(data.base)
const branch=data.status?.branch||''
scopeButton.replaceChildren()
scopeButton.hidden=!data.status
title.hidden=Boolean(data.status)
if(data.status){
if(mode==='uncommitted')scopeButton.append(el('span',{text:skinText('Uncommitted changes')}))
else{
const head=base&&branch&&base!==branch?branch:skinText('working tree')
const arrow=glyph('arrow')
arrow.setAttribute('data-claude-changes-arrow','')
arrow.setAttribute('role','img')
arrow.setAttribute('aria-label',skinText('scope-to'))
arrow.removeAttribute('aria-hidden')
scopeButton.append(el('span',{text:base||'HEAD'}),arrow,el('span',{text:head}))
}
const label=mode==='uncommitted'?skinText('Uncommitted changes'):(base||'HEAD')+' → '+(base&&branch&&base!==branch?branch:skinText('working tree'))
scopeButton.dataset.label=label
scopeButton.setAttribute('aria-label',skinText('Diff scope: {0}',label))
scopeButton.append(glyph('caretDown'))
}
const hasFiles=data.files.length>0
paint()
const scroll=diffsPane.scrollTop
observer?.disconnect()
visible.clear()
sections.clear()
diffsPane.replaceChildren()
if(data.large&&hasFiles)diffsPane.append(el('div',{'data-claude-changes-banner':'',text:skinText('Files are collapsed for large diffs. Select a file to expand it.')}))
for(const group of groups()){
for(const file of group.files){
const open=!isCollapsed(file)
const section=el('section',{'data-claude-diff-file':'','data-path':file.path,'aria-expanded':open?'true':'false'})
const head=el('div',{'data-claude-diff-head':'','data-path':file.path,title:file.path,role:'button',tabindex:'0','aria-expanded':open?'true':'false'},
el('span',{'data-claude-diff-chevron':''},glyph('fold')),...fileLabel(file),el('span',{'data-claude-diff-chips':''}),
el('span',{'data-claude-diff-actions':''},counts(file),
CLAUDE_IMAGE_FILE.test(file.path)?button('image','View image',()=>openFile(file)):null,
button('open','Open file',()=>openFile(file))))
head.addEventListener('click',()=>toggleFile(file,section.getAttribute('aria-expanded')!=='true'))
head.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleFile(file,section.getAttribute('aria-expanded')!=='true')}})
section.append(head,el('div',{'data-claude-diff-body':''}))
diffsPane.append(section)
sections.set(file.path,section)
if(open)renderDiff(file.path)
observer?.observe(section)
}
}
diffsPane.scrollTop=scroll
renderList()
applyLayout()
emptyNote.replaceChildren(...emptyState())
}
const sectionOpen=group=>openSections.has(group.kind)?openSections.get(group.kind):group.files.some(file=>file.path===selected)
const renderList=()=>{
const focused=listPane.contains(doc.activeElement)?doc.activeElement.getAttribute('data-key'):null
listPane.replaceChildren()
const guides=depth=>depth?{'data-depth':String(depth),style:`--cs-tree-depth: ${depth}`}:{}
const fileRow=(file,depth,lift,flat)=>{
const row=el('div',{'data-claude-changes-row':'','data-key':'file:'+file.path,'data-path':file.path,title:file.path,role:'treeitem',tabindex:'-1','aria-level':String(depth+lift+1),'aria-current':file.path===selected?'true':null,...guides(depth)},
...fileLabel(file,{dir:flat}),counts(file))
row.addEventListener('click',()=>goTo(file.path))
return row
}
const nodesInto=(nodes,depth,lift,out)=>{
for(const node of nodes){
if(node.kind==='file'){out.push(fileRow(node.file,depth,lift,!settings.groupByFolder));continue}
const open=!closedFolders.has(node.path)
const row=el('button',{type:'button','data-claude-changes-folder':'','data-key':'dir:'+node.path,'data-dir':node.path,title:node.path,role:'treeitem',tabindex:'-1','aria-level':String(depth+lift+1),'aria-expanded':open?'true':'false',...guides(depth)},
glyph('caretRight'),el('span',{'data-claude-diff-name':'',text:node.name}))
row.addEventListener('click',()=>toggleFolder(node.path))
out.push(row)
if(open)nodesInto(node.children,depth+1,lift,out)
}
}
for(const group of groups()){
const rows=[]
if(!group.title){nodesInto(group.nodes,0,0,rows);listPane.append(...rows);continue}
const open=sectionOpen(group)
const head=el('button',{type:'button','data-claude-changes-section':group.kind,'data-key':'section:'+group.kind,role:'treeitem',tabindex:'-1','aria-level':'1','aria-expanded':open?'true':'false'},
glyph('caretRight'),el('span',{'data-claude-section-label':'',text:group.title}),el('span',{'data-claude-section-count':'',text:String(group.files.length)}))
head.addEventListener('click',()=>{openSections.set(group.kind,!sectionOpen(group));renderList()})
if(open)nodesInto(group.nodes,0,1,rows)
listPane.append(el('div',{'data-claude-changes-group':group.kind,role:'group'},head,...rows))
}
if(focused)listPane.querySelector(`[data-key="${win.CSS.escape(focused)}"]`)?.focus()
clipDirs()
}
const toggleFolder=path=>{if(closedFolders.has(path))closedFolders.delete(path);else closedFolders.add(path);renderList()}
const onTreeKey=event=>{
const rows=[...listPane.querySelectorAll("[role='treeitem']")]
if(!rows.length)return
const now=rows.includes(doc.activeElement)?doc.activeElement:rows.find(row=>row.getAttribute('aria-current')==='true')||null
const at=now?rows.indexOf(now):-1
const focus=row=>{if(row){row.focus();row.scrollIntoView?.({block:'nearest'})}}
const expandable=now?.hasAttribute('aria-expanded')
const isOpen=now?.getAttribute('aria-expanded')==='true'
const key=event.key
if(key==='ArrowDown')focus(rows[Math.min(rows.length-1,at+1)])
else if(key==='ArrowUp')focus(rows[Math.max(0,at-1)])
else if(key==='Home')focus(rows[0])
else if(key==='End')focus(rows[rows.length-1])
else if(key==='ArrowRight'&&now){if(expandable&&!isOpen)now.click();else if(expandable)focus(rows[at+1])}
else if(key==='ArrowLeft'&&now){
if(expandable&&isOpen)now.click()
else{const level=Number(now.getAttribute('aria-level'));for(let up=at-1;up>=0;up--)if(Number(rows[up].getAttribute('aria-level'))<level){focus(rows[up]);break}}
}else if(key==='Enter'&&now){
const path=now.getAttribute('data-path')
if(path&&(event.ctrlKey||event.metaKey)){const file=data.files.find(item=>item.path===path);if(file)openFile(file)}else now.click()
}else return
event.preventDefault()
event.stopPropagation()
}
const goTo=path=>{
const file=data.files.find(item=>item.path===path)
const section=sections.get(path)
if(!file||!section)return
selected=path
markSelected()
if(isCollapsed(file))toggleFile(file,true)
diffsPane.scrollTop+=section.getBoundingClientRect().top-diffsPane.getBoundingClientRect().top
}
let menu=null,submenu=null,menuAnchor=null
const closeMenus=()=>{
const inside=[menu,submenu,searchBox].some(node=>node?.contains(doc.activeElement))
submenu?.remove();menu?.remove();searchBox?.remove()
submenu=menu=searchBox=null
card?.querySelectorAll("[aria-expanded='true'][aria-haspopup='menu']").forEach(node=>node.setAttribute('aria-expanded','false'))
if(inside&&menuAnchor?.isConnected)menuAnchor.focus({preventScroll:true})
menuAnchor=null
}
const paintCheck=(row,on,hint)=>{
row.setAttribute('aria-checked',String(Boolean(on)))
const tail=row.querySelector('[data-claude-menu-tail]')
tail.querySelector('[data-claude-menu-check]')?.remove()
if(on){const check=glyph('check');check.setAttribute('data-claude-menu-check','');tail.prepend(check)}
if(hint!==undefined){
tail.querySelector('[data-claude-menu-hint]')?.remove()
if(hint)tail.append(el('span',{'data-claude-menu-hint':'',text:hint}))
}
}
const menuRow=(item,onOpenSub)=>{
const role=item.checked===undefined?'menuitem':item.radio?'menuitemradio':'menuitemcheckbox'
const row=el('div',{'data-claude-menu-row':'',role,'aria-checked':item.checked===undefined?null:String(Boolean(item.checked)),'aria-disabled':item.disabled?'true':null,title:item.tooltip||null,tabindex:'-1'},el('span',{text:skinText(item.label)}))
const tail=el('span',{'data-claude-menu-tail':''})
if(item.checked){const check=glyph('check');check.setAttribute('data-claude-menu-check','');tail.append(check)}
if(item.hint)tail.append(el('span',{'data-claude-menu-hint':'',text:item.hint}))
if(item.sub){tail.append(glyph('chevron'));row.setAttribute('aria-haspopup','menu')}
row.append(tail)
row.addEventListener('pointerenter',()=>onOpenSub?.(item.sub?row:null,item))
row.addEventListener('click',event=>{
event.preventDefault();event.stopPropagation()
if(item.disabled)return
if(item.sub){onOpenSub?.(row,item);return}
if(item.keepOpen){item.onSelect?.();paintCheck(row,item.isChecked(),item.hintNow?.()??undefined);return}
closeMenus()
item.onSelect?.()
})
return row
}
const showMenu=(anchor,items,align='right')=>{
if(menu){const same=anchor?.getAttribute?.('aria-expanded')==='true';closeMenus();if(same)return}
menu=el('div',{'data-claude-files-menu':'main',role:'menu'})
const openSub=(row,item)=>{
submenu?.remove();submenu=null
menu.querySelectorAll('[data-claude-menu-open]').forEach(node=>node.removeAttribute('data-claude-menu-open'))
if(!row)return
row.setAttribute('data-claude-menu-open','')
submenu=item.buildSub()
doc.body.append(submenu)
const box=row.getBoundingClientRect(),outer=menu.getBoundingClientRect()
const right=outer.right+4
submenu.style.left=(right+submenu.offsetWidth<win.innerWidth-8&&align==='left'?right:Math.max(8,outer.left-submenu.offsetWidth-4))+'px'
submenu.style.top=Math.max(8,Math.min(box.top-5,win.innerHeight-submenu.offsetHeight-8))+'px'
submenu.querySelector('input')?.focus()
}
for(const item of items)menu.append(item==='-'?el('div',{role:'separator'}):menuRow(item,openSub))
doc.body.append(menu)
menuAnchor=anchor?.focus?anchor:null
const box=anchor?.getBoundingClientRect?anchor.getBoundingClientRect():{left:anchor.x,right:anchor.x,top:anchor.y,bottom:anchor.y-6}
if(anchor?.setAttribute)anchor.setAttribute('aria-expanded','true')
menu.style.left=Math.max(8,Math.min(align==='left'?box.left:box.right-menu.offsetWidth,win.innerWidth-menu.offsetWidth-8))+'px'
menu.style.top=Math.round(Math.max(8,Math.min(box.bottom+6,win.innerHeight-menu.offsetHeight-8)))+'px'
if(anchor?.matches?.(':focus-visible'))menu.querySelector("[data-claude-menu-row]:not([aria-disabled='true'])")?.focus()
}
const onMenuKey=event=>{
const layer=submenu?.contains(doc.activeElement)?submenu:menu
const typing=doc.activeElement?.tagName==='INPUT'
const rows=[...layer.querySelectorAll('[data-claude-menu-row]')].filter(row=>row.getAttribute('aria-disabled')!=='true')
const at=rows.indexOf(doc.activeElement)
const key=event.key
const go=row=>{if(row){row.focus();row.scrollIntoView?.({block:'nearest'})}}
if(key==='ArrowDown'||key==='ArrowUp')go(rows[at<0?(key==='ArrowDown'?0:rows.length-1):(at+(key==='ArrowDown'?1:-1)+rows.length)%rows.length])
else if(!typing&&(key==='Home'||key==='End'))go(key==='Home'?rows[0]:rows[rows.length-1])
else if(at>=0&&rows[at].hasAttribute('aria-haspopup')&&(key==='ArrowRight'||key==='Enter'||key===' ')){
rows[at].click()
if(!submenu?.contains(doc.activeElement))submenu?.querySelector("[data-claude-menu-row]:not([aria-disabled='true'])")?.focus()
}else if(at>=0&&(key==='Enter'||key===' '))rows[at].click()
else if(!typing&&key==='ArrowLeft'&&layer===submenu){
const parent=menu.querySelector('[data-claude-menu-open]')
submenu.remove();submenu=null
parent?.removeAttribute('data-claude-menu-open')
parent?.focus()
}else return false
event.preventDefault();event.stopPropagation()
return true
}
const simpleSub=items=>()=>{
const box=el('div',{'data-claude-files-menu':'sub',role:'menu'})
for(const item of items)box.append(menuRow(item))
return box
}
const openScopeMenu=anchor=>{
const base=baseLabel(data.base)||'base'
const branchSub=()=>{
const box=el('div',{'data-claude-files-menu':'sub','data-claude-branch-menu':'',role:'menu'})
const input=el('input',{type:'text',placeholder:skinText('Search branches'),'aria-label':skinText('Search branches'),spellcheck:'false'})
const list=el('div',{'data-claude-branch-list':''})
const ordered=()=>{
const fallback=defaultName()
const rest=data.bases.filter(branch=>branch.name!==fallback&&baseLabel(branch.name)!==data.status?.branch).sort((a,b)=>a.name.localeCompare(b.name))
const first=data.bases.find(branch=>branch.name===fallback)
return first?[first,...rest]:rest
}
const fill=()=>{
const query=input.value.trim().toLowerCase()
const fallback=defaultName()
const current=customBase()||fallback
list.replaceChildren(...ordered().filter(branch=>!query||branch.name.toLowerCase().includes(query)).slice(0,200).map(branch=>menuRow({
label:baseLabel(branch.name)===branch.name||!data.bases.some(other=>other!==branch&&baseLabel(other.name)===baseLabel(branch.name))?baseLabel(branch.name):branch.name,
checked:branch.name===current,radio:true,hint:branch.name===fallback?'default':null,
onSelect:()=>{if(branch.name===fallback)delete settings.bases[data.repo];else settings.bases[data.repo]=branch.name;saveSettings();mode='all';load()}
})))
if(!list.childElementCount)list.append(el('div',{'data-claude-menu-empty':'',text:skinText(data.basesFailed?'Couldn’t load branches':data.loading&&!data.bases.length?'Loading branches…':'No branches match')}))
}
input.addEventListener('input',fill)
input.addEventListener('keydown',event=>{if(event.key==='Enter')list.querySelector('[data-claude-menu-row]')?.click();if(event.key==='Escape'){event.stopPropagation();closeMenus()}})
input.addEventListener('pointerdown',event=>event.stopPropagation())
fill()
box.append(el('div',{'data-claude-branch-search':''},input),list)
return box
}
showMenu(anchor,[
{label:'All changes',checked:mode==='all',radio:true,hint:skinText('vs {0}',base),onSelect:()=>{mode='all';load()}},
{label:'Uncommitted changes',checked:mode==='uncommitted',radio:true,onSelect:()=>{mode='uncommitted';load()}},
'-',
{label:'Compare against',hint:base,sub:true,buildSub:branchSub}
],'left')
}
const toggle=(key,after=render)=>({checked:Boolean(settings[key]),keepOpen:true,isChecked:()=>Boolean(settings[key]),onSelect:()=>{settings[key]=!settings[key];saveSettings();after()}})
const splitHint=()=>settings.sideBySide&&!canSplit()?skinText('Needs a wider pane'):null
const openMoreMenu=anchor=>{
const refresh={label:'Refresh',onSelect:()=>{diffs.clear();signature='';load()}}
const hermesView={label:'Hermes view',checked:Boolean(settings.hermesView),onSelect:()=>setHermesView(!settings.hermesView)}
if(settings.hermesView){showMenu(anchor,[hermesView]);return}
if(!data.files.length){showMenu(anchor,[refresh,'-',hermesView]);return}
const positions=[['auto','Automatic'],['left','Left'],['right','Right']]
const fileItems=narrow?[]:[{label:'Show files',checked:filesShown(),keepOpen:true,isChecked:filesShown,hint:'Ctrl+Shift+Y',onSelect:()=>toggleFiles()}]
showMenu(anchor,[
...fileItems,
{label:'File list position',hint:skinText(positions.find(([key])=>key===settings.listPosition)?.[1]||'Automatic'),sub:true,
buildSub:simpleSub(positions.map(([key,label])=>({label,checked:settings.listPosition===key,radio:true,onSelect:()=>{settings.listPosition=key;saveSettings();paint()}})))},
{label:'Group files by folder',...toggle('groupByFolder')},
{label:'Separate test, build, and generated files',...toggle('separateGenerated')},
'-',
{label:'Collapse all files',onSelect:()=>{for(const file of data.files)collapsed.set(file.path,true);render()}},
{label:'Expand all files',disabled:data.large,tooltip:data.large?skinText('This diff is too large to expand at once. Select a file to expand it.'):null,onSelect:()=>{for(const file of data.files)collapsed.set(file.path,false);render()}},
'-',
{label:'Side by side',hint:splitHint(),hintNow:()=>splitHint()||'',...toggle('sideBySide')},
{label:'Word wrap',...toggle('wordWrap',paint)},
{label:'Highlight changed words',...toggle('highlightWords')},
{label:'Hide whitespace changes',...toggle('hideWhitespace')},
'-',
refresh,
hermesView
])
}
const onRowMenu=event=>{
const path=event.target?.closest?.('[data-claude-changes-row], [data-claude-diff-head]')?.getAttribute('data-path')
const file=path&&data.files.find(item=>item.path===path)
if(!file)return
event.preventDefault()
event.stopPropagation()
closeMenus()
showMenu({x:event.clientX,y:event.clientY},[
{label:'Copy path',onSelect:()=>{win.navigator.clipboard?.writeText(absPath(file)).catch(()=>{})}},
{label:'Open file',hint:'Ctrl+Enter',onSelect:()=>openFile(file)}
],'left')
}
let searchBox=null
const SEARCH_SHOWN=100
const fuzzy=(path,query)=>{
const text=path.toLowerCase()
const nameAt=path.lastIndexOf('/')+1
const attempt=from=>{
const hits=[]
let at=from,score=0,last=-2
for(const char of query){
const found=text.indexOf(char,at)
if(found<0)return null
score+=1+(found===last+1?5:0)+(found===0||text[found-1]==='/'||text[found-1]==='.'||text[found-1]==='_'||text[found-1]==='-'?3:0)+(found>=nameAt?2:0)
hits.push(found)
last=found
at=found+1
}
return{score:score-(path.length / 100),hits}
}
const inName=nameAt?attempt(nameAt):null
const anywhere=attempt(0)
if(inName&&anywhere)return inName.score+10>=anywhere.score?{...inName,score:inName.score+10}:anywhere
return inName?{...inName,score:inName.score+10}:anywhere
}
const openSearch=anchor=>{
if(searchBox){closeMenus();return}
closeMenus()
searchBox=el('div',{'data-claude-changes-search':''})
const input=el('input',{type:'text',placeholder:skinText('Search changed files'),'aria-label':skinText('Search changed files'),spellcheck:'false'})
const list=el('div',{'data-claude-changes-search-list':''})
const footer=el('div',{'data-claude-changes-search-more':''})
let active=0,matches=[]
const fill=()=>{
const query=input.value.trim().toLowerCase().replace(/\s+/g,'')
const order=groups().flatMap(group=>group.files)
matches=!query?order.map(file=>({file,hits:null}))
:order.map(file=>{const found=fuzzy(file.path,query);return found&&{file,hits:new Set(found.hits),score:found.score}}).filter(Boolean).sort((a,b)=>b.score-a.score||a.file.path.localeCompare(b.file.path))
const shown=matches.slice(0,SEARCH_SHOWN)
active=Math.min(active,Math.max(0,shown.length-1))
list.replaceChildren(...shown.map(({file,hits},at)=>{
const row=el('div',{'data-claude-changes-row':'',title:file.path,'aria-selected':at===active?'true':'false'},...fileLabel(file,{hits}),counts(file))
row.addEventListener('click',()=>{closeMenus();goTo(file.path)})
return row
}))
const more=matches.length-shown.length
footer.textContent=more>0?skinText('{0} more files. Keep typing to narrow.',more):matches.length?'':skinText('No matching files')
list.querySelector("[aria-selected='true']")?.scrollIntoView({block:'nearest'})
}
input.addEventListener('input',()=>{active=0;fill()})
input.addEventListener('keydown',event=>{
const count=Math.min(matches.length,SEARCH_SHOWN)
if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();if(count){active=(active+(event.key==='ArrowDown'?1:count-1))%count;fill()}}
else if(event.key==='Enter'){event.preventDefault();const file=matches[active]?.file;closeMenus();if(file)goTo(file.path)}
else if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeMenus()}
})
searchBox.append(el('div',{'data-claude-changes-search-field':''},input),list,footer)
doc.body.append(searchBox)
fill()
const near=anchor?.getBoundingClientRect?.()||card.getBoundingClientRect()
const width=Math.min(352,win.innerWidth-16)
searchBox.style.width=width+'px'
searchBox.style.left=Math.max(8,Math.min(near.right-width,win.innerWidth-width-8))+'px'
const below=win.innerHeight-near.bottom
searchBox.style.top=Math.round(below<200&&near.top>below?Math.max(8,near.top-searchBox.offsetHeight-4):near.bottom+4)+'px'
input.focus()
}
const onOutside=event=>{
if(!menu&&!searchBox)return
if(event.target?.closest?.("[data-claude-files-menu], [data-claude-changes-search], [data-claude-changes-scope], [data-claude-changes-action='more'], [data-claude-changes-action='search']"))return
closeMenus()
}
const onKey=event=>{
if(event.key==='Escape'&&(menu||searchBox)){event.preventDefault();event.stopPropagation();closeMenus();return}
if(menu&&onMenuKey(event))return
if(!card?.isConnected)return
const mod=(event.ctrlKey||event.metaKey)&&!event.altKey
if(root.getAttribute('data-claude-last-pane')!=='changes')return
if(mod&&event.shiftKey&&event.key.toLowerCase()==='y'){event.preventDefault();event.stopPropagation();toggleFiles()}
}
const onPress=event=>{
const zone=event.target?.closest?.('[data-tree-group]')?.getAttribute('data-tree-group')
if(zone==='grp-review')root.setAttribute('data-claude-last-pane','changes')
else if(zone==='grp-files'||event.target?.closest?.('[data-claude-preview-column]'))root.setAttribute('data-claude-last-pane','files')
}
let lastCwd=null,poll=0
const place=()=>{
frame=0
if(disposed)return
const zone=doc.querySelector("[data-tree-group='grp-review']:not([data-pane-host])")
const aside=zone?.querySelector('aside')
const host=aside?.parentElement
if(!host){if(card&&!card.isConnected)card=null;return}
let due=false
if(!card||card.parentElement!==host){
doc.querySelectorAll('[data-claude-changes]').forEach(node=>node.remove())
build(host)
applyView()
render()
if(scrollAfterRebuild){diffsPane.scrollTop=scrollAfterRebuild;scrollAfterRebuild=0}
due=true
}
const cwd=cwdNow()
if(cwd!==lastCwd){lastCwd=cwd;due=true;if(data.cwd&&data.cwd!==cwd){diffs.clear();collapsed.clear();closedFolders.clear();openSections.clear();signature='';selected=''}}
if(due&&!settings.hermesView)load()
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const mutations=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [data-tree-group='grp-sessions'] *, [contenteditable='true'], textarea",schedule)
const tick=()=>{if(Date.now()-busy>60000&&card?.isConnected&&card.offsetWidth&&!settings.hermesView&&doc.visibilityState!=='hidden'&&!menu&&!searchBox)load({quiet:true})}
poll=win.setInterval(tick,6000)
const onFocus=()=>tick()
win.addEventListener('focus',onFocus)
const onStoredSettingsChanged=event=>{
if(event?.detail?.key==='skin-language'&&card){
closeMenus()
scrollAfterRebuild=diffsPane?.scrollTop||0
card.remove();card=null;schedule()
}
if(event?.detail?.key!==CLAUDE_CHANGES_SETTINGS_KEY)return
let stored={}
try{stored=JSON.parse(readSkinStoredText(win,CLAUDE_CHANGES_SETTINGS_KEY)||'{}')||{}}catch{stored={}}
const hermesViewBefore=Boolean(settings.hermesView)
const hermesViewNow=Boolean(stored.hermesView)
Object.assign(settings,CLAUDE_CHANGES_DEFAULTS,stored,{bases:{...(stored.bases||{})},hermesView:hermesViewBefore})
if(hermesViewNow!==hermesViewBefore&&!card){
settings.hermesView=hermesViewNow
return
}
if(hermesViewNow!==hermesViewBefore){
setHermesView(hermesViewNow)
return
}
if(!card)return
render()
paint()
}
win.addEventListener(skinSettingsChangedEvent(),onStoredSettingsChanged)
doc.addEventListener('pointerdown',onOutside,true)
doc.addEventListener('pointerdown',onPress,true)
doc.addEventListener('keydown',onKey,true)
place()
return()=>{
disposed=true
closeMenus()
mutations.disconnect()
observer?.disconnect()
sizer?.disconnect()
win.clearInterval(poll)
win.removeEventListener('focus',onFocus)
win.removeEventListener(skinSettingsChangedEvent(),onStoredSettingsChanged)
doc.removeEventListener('pointerdown',onOutside,true)
doc.removeEventListener('pointerdown',onPress,true)
doc.removeEventListener('keydown',onKey,true)
if(frame)win.cancelAnimationFrame(frame)
doc.querySelectorAll('[data-claude-changes]').forEach(node=>node.remove())
doc.querySelectorAll('[data-claude-changes-host]').forEach(node=>node.removeAttribute('data-claude-changes-host'))
doc.querySelectorAll('[data-claude-changes-hermes]').forEach(node=>node.removeAttribute('data-claude-changes-hermes'))
if(root.getAttribute('data-claude-expanded')==='changes')root.removeAttribute('data-claude-expanded')
root.removeAttribute('data-claude-last-pane')
}
}
const CLAUDE_OVERFLOW_TOOLS=[
{selector:"button:has(i[class~='codicon-layout-sidebar-left'])",icon:'layout-sidebar-left',cluster:'left'},
{selector:"button:has(i[class~='codicon-layout'])",icon:'layout'},
{selector:"button:has(> i[class~='codicon-comment-discussion'])",icon:'screen-full'},
{selector:"button:has(> i[class~='codicon-arrow-swap'])",icon:'arrow-swap'},
{selector:"button[data-tour='right-pane-toggle']",icon:'layout-sidebar-right',side:true}
]
function installClaudePaneTools({runAction,listActions,paneVisibility,revealPane=null,undismissPane=null,workspace=null,pluginDecisions=null,sidePanes=null,document:doc=globalThis.document,window:win=globalThis.window}={}){
if(typeof runAction!=='function')return()=>{}
let allowed=null
try{allowed=new Set((listActions?.()||[]).map(action=>action.id))}catch{allowed=null}
const skinPanes=sidePanes||(typeof host!=='undefined'&&host?.request?createClaudeSidePanes({api:host,document:doc,window:win}):null)
const tools=CLAUDE_PANE_TOOLS.filter(tool=>tool.skin?Boolean(skinPanes):!tool.action||!allowed?.size||allowed.has(tool.action)).map(tool=>({...tool,get label(){return skinText(tool.text)}}))
let group=null,menu=null,more=null,frame=0,disposed=false
const offs=[]
if(skinPanes)offs.push(()=>skinPanes.dispose())
const CLAUDE_FILES_HIDDEN_ATTR='data-claude-files-hidden'
const CLAUDE_FILES_HIDDEN_STORAGE_KEY='claude-chat-look.files.hidden'
const root=doc.documentElement
const filesHidden=()=>root.getAttribute(CLAUDE_FILES_HIDDEN_ATTR)==='true'
const setFilesHidden=on=>{
if(on)root.setAttribute(CLAUDE_FILES_HIDDEN_ATTR,'true')
else root.removeAttribute(CLAUDE_FILES_HIDDEN_ATTR)
writeSkinStoredText(win,CLAUDE_FILES_HIDDEN_STORAGE_KEY,on?'true':'false')
}
let stored=null
stored=readSkinStoredText(win,CLAUDE_FILES_HIDDEN_STORAGE_KEY)
if(stored!=='false')root.setAttribute(CLAUDE_FILES_HIDDEN_ATTR,'true')
offs.push(()=>{root.removeAttribute(CLAUDE_FILES_HIDDEN_ATTR);root.removeAttribute('data-claude-no-workspace');root.removeAttribute('data-claude-review-off');doc.querySelectorAll('[data-claude-plugin-zone]').forEach(node=>node.removeAttribute('data-claude-plugin-zone'))})
const hasWorkspace=()=>{
if(typeof workspace?.get!=='function')return true
try{return Boolean(String(workspace.get()??'').trim())}catch{return true}
}
if(typeof workspace?.listen==='function')try{const off=workspace.listen(()=>schedule());if(typeof off==='function')offs.push(off)}catch{}
const setActive=(button,on)=>{
const value=on?'true':'false'
if(button.getAttribute('aria-pressed')!==value)button.setAttribute('aria-pressed',value)
}
const closeMenu=()=>{
menu?.remove()
menu=null
more?.setAttribute('aria-expanded','false')
}
const openMenu=()=>{
if(menu)return closeMenu()
menu=doc.createElement('div')
menu.setAttribute('role','menu')
menu.dataset.claudeAccountMenu=''
menu.dataset.claudeOverflowMenu=''
for(const entry of CLAUDE_OVERFLOW_TOOLS){
const native=doc.querySelector("[data-titlebar-cluster='"+(entry.cluster||'right')+"']")?.querySelector(entry.selector)
if(!native)continue
const item=doc.createElement('button')
item.type='button'
item.setAttribute('role','menuitem')
item.dataset.claudeAccountItem=''
const glyph=doc.createElement('i')
glyph.className='codicon codicon-'+entry.icon
glyph.setAttribute('aria-hidden','true')
const label=doc.createElement('span')
label.dataset.claudeAccountLabel=''
label.textContent=entry.side?skinText(sideTools().some(isOpen)?'hide-right-sidebar':'show-right-sidebar'):(native.getAttribute('aria-label')||'').split(' · ')[0]
item.append(glyph,label)
item.addEventListener('click',()=>{closeMenu();if(entry.side)toggleSide();else native.click()})
menu.append(item)
}
if(!menu.childElementCount){menu=null;return}
doc.body.append(menu)
const rect=more.getBoundingClientRect()
menu.style.top=(rect.bottom+4)+'px'
menu.style.right=Math.max(8,win.innerWidth-rect.right)+'px'
more.setAttribute('aria-expanded','true')
menu.querySelector('button')?.focus()
}
const button=(template,icon,label)=>{
const element=doc.createElement('button')
element.type='button'
element.className=template?.className||''
element.dataset.claudePaneTool=icon
element.setAttribute('aria-label',label)
element.title=label
let glyph
if(CLAUDE_PANE_ICONS[icon]){
glyph=claudeGlyph(doc,CLAUDE_PANE_ICONS[icon])
glyph.dataset.claudePaneGlyph=''
}else{
glyph=doc.createElement('i')
glyph.className='codicon codicon-'+icon
}
glyph.setAttribute('aria-hidden','true')
element.append(glyph)
element.addEventListener('pointerdown',event=>event.stopPropagation())
return element
}
const build=template=>{
group=doc.createElement('div')
group.dataset.claudePaneTools=''
for(const tool of tools){
if(tool.skin)continue
const element=button(template,tool.icon,tool.label)
element.setAttribute('aria-pressed','false')
element.addEventListener('click',()=>{toggle(tool);schedule()})
tool.element=element
group.append(element)
}
jobs=button(template,'routines',skinText('nav-cron'))
jobs.setAttribute('aria-pressed','false')
jobs.style.display='none'
jobs.addEventListener('click',()=>{toggleJobs();schedule()})
group.append(jobs)
tabStrip=doc.createElement('div')
tabStrip.dataset.claudeSideTabs=''
tabStrip.style.display='none'
tabList=doc.createElement('span')
tabList.dataset.claudeSideTabList=''
tabList.setAttribute('role','tablist')
tabList.setAttribute('aria-label',skinText('side-panel'))
tabsMore=button(template,'chevron-down',skinText('open-tabs'))
tabsMore.dataset.claudePaneTool='tabs'
tabsMore.style.display='none'
tabsMore.setAttribute('aria-haspopup','menu')
tabsMore.addEventListener('click',()=>{if(paneMenu)closePaneMenu();else openTabsMenu()})
addPane=button(template,'add',skinText('add-panel'))
addPane.setAttribute('aria-haspopup','menu')
addPane.addEventListener('click',()=>{if(paneMenu)closePaneMenu();else openPaneMenu();schedule()})
tabStrip.append(tabList,tabsMore,addPane)
group.append(tabStrip)
expandPane=button(template,'expand',skinText('Expand browser'))
expandPane.style.display='none'
expandPane.addEventListener('click',()=>{
const expanded=root.getAttribute('data-claude-expanded')
const toggle=expandToggle(expanded||EXPAND_TARGETS[activeTab])
if(toggle)toggle.click()
else if(expanded)root.removeAttribute('data-claude-expanded')
schedule()
})
floatButton=button(template,'float',skinText('Float the terminal'))
floatButton.style.display='none'
floatButton.addEventListener('click',()=>{setFloating(true);schedule()})
group.append(floatButton,expandPane)
const details=button(template,'details',skinText('Session details'))
details.setAttribute('aria-pressed',String(root.hasAttribute('data-claude-details-open')))
details.addEventListener('click',()=>root.dispatchEvent(new win.CustomEvent('claude-session-details')))
group.append(details)
panelToggle=button(template,'panel','Toggle side panel')
panelToggle.setAttribute('aria-pressed','false')
panelToggle.addEventListener('click',()=>{togglePanel();schedule()})
group.append(panelToggle)
more=button(template,'kebab-vertical',skinText('view-options'))
more.dataset.claudePaneTool='more'
more.setAttribute('aria-haspopup','menu')
more.setAttribute('aria-expanded','false')
more.addEventListener('click',openMenu)
group.append(more)
}
let jobs=null
let panelToggle=null,addPane=null,picker=null,paneMenu=null,lastOpen=[]
let tabStrip=null,tabList=null,tabsMore=null,floatButton=null,expandPane=null
let liftedIcon=''
const liftedSlot=doc.createElement('span')
liftedSlot.dataset.claudeLiftedSlot=''
liftedSlot.style.cssText='display:inline-block;flex:none;height:1px'
let tabOrder=[],activeTab=null,tabsSignature='',floating=false,expandMode=''
const EXPAND_TARGETS={browser:'browser',terminal:'terminal',files:'files',review:'changes'}
const expandToggle=target=>!target?null:target==='changes'
?doc.querySelector("[data-claude-changes-tools] [data-claude-changes-action='expand']")
:doc.querySelector("[data-claude-expand-target='"+target+"']")
const openPanes=()=>tools.filter(isOpen)
const closePicker=()=>{
if(!picker)return
picker.remove()
picker=null
schedule()
}
const closePaneMenu=()=>{
if(!paneMenu)return
paneMenu.remove()
paneMenu=null
addPane?.setAttribute('aria-expanded','false')
tabsMore?.setAttribute('aria-expanded','false')
}
const pickerRow=tool=>{
const row=doc.createElement('button')
row.type='button'
row.dataset.claudePickerItem=tool.id
const glyph=claudeGlyph(doc,CLAUDE_PANE_ICONS[tool.icon]||CLAUDE_PANE_ICONS.panel)
const label=doc.createElement('span')
label.dataset.claudePickerLabel=''
label.textContent=tool.label
const keys=doc.createElement('span')
keys.dataset.claudePickerKeys=''
keys.textContent=claudePaneShortcut(win,tool.id)
row.append(glyph,label,keys)
row.setAttribute('role','menuitem')
const needsFolder=!isOpen(tool)&&(tool.id==='review'||tool.id==='files')&&!hasWorkspace()
if(needsFolder){row.setAttribute('aria-disabled','true');row.title='Available once this session has a folder'}
row.addEventListener('click',()=>{
if(needsFolder)return
closePaneMenu()
closePicker()
openFromList(tool)
schedule()
})
return row
}
const openFromList=tool=>{
if(!isOpen(tool)){toggle(tool);return}
if(tool.id==='terminal')press("[data-tree-group='grp-terminal'] [data-claude-terminal-header='add']")
else if(tool.id==='browser')doc.querySelector(localizedLabels("[data-claude-browser-strip] button[aria-label='New tab']"))?.click()
activeTab=tool.id
}
const pickerList=()=>{
const list=doc.createElement('div')
list.dataset.claudePickerList=''
const order=['review','browser','files','terminal','sidechat','tasks','plan','runs']
for(const tool of[...tools].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)))list.append(pickerRow(tool))
return list
}
const openPicker=()=>{
const main=groupWrap('grp-main')
if(!main)return
picker=doc.createElement('div')
picker.dataset.claudePanePicker=''
picker.setAttribute('role','dialog')
picker.setAttribute('aria-label',skinText('side-panel'))
const list=pickerList()
const sash=doc.createElement('span')
sash.dataset.claudePickerSash=''
sash.addEventListener('pointerdown',event=>{
if(event.button!==0)return
event.preventDefault()
const startX=event.clientX,startWidth=cardWidth()
root.setAttribute('data-claude-side-resizing','x')
const move=moveEvent=>{
sizes.side=sizes.preview=clamp(startWidth-(moveEvent.clientX-startX),SIDE_MIN,columnMax(null))
applySizes()
schedule()
}
const up=()=>{
doc.removeEventListener('pointermove',move,true)
doc.removeEventListener('pointerup',up,true)
root.removeAttribute('data-claude-side-resizing')
saveSizes()
}
doc.addEventListener('pointermove',move,true)
doc.addEventListener('pointerup',up,true)
})
picker.append(sash,list)
const box=main.getBoundingClientRect()
picker.style.top=box.top+'px'
picker.style.height=box.height+'px'
doc.body.append(picker)
list.querySelector('button:not([aria-disabled])')?.focus()
schedule()
}
const toolById=id=>tools.find(tool=>tool.id===id)
const openTabsMenu=()=>{
paneMenu=doc.createElement('div')
paneMenu.dataset.claudePanePicker='menu'
paneMenu.setAttribute('role','menu')
paneMenu.setAttribute('aria-label',skinText('open-tabs'))
const list=doc.createElement('div')
list.dataset.claudePickerList=''
for(const id of tabOrder){
const tool=toolById(id)
if(!tool)continue
const row=doc.createElement('button')
row.type='button'
row.dataset.claudePickerItem=id
row.dataset.claudeTabRow=''
row.setAttribute('role','menuitemradio')
row.setAttribute('aria-checked',id===activeTab?'true':'false')
const label=doc.createElement('span')
label.dataset.claudePickerLabel=''
label.textContent=tool.label
const spacer=doc.createElement('span')
spacer.dataset.claudePickerKeys=''
if(id===activeTab){
const check=claudeGlyph(doc,CLAUDE_PANE_ICONS.check)
check.dataset.claudeMenuCheck=''
spacer.append(check)
}
const close=claudeGlyph(doc,CLAUDE_PANE_ICONS.close)
close.dataset.claudeTabClose=''
close.setAttribute('aria-label',skinText('close-named',tool.label))
row.append(claudeGlyph(doc,CLAUDE_PANE_ICONS[tool.icon]),label,spacer,close)
row.addEventListener('click',event=>{
closePaneMenu()
if(event.target.closest?.('[data-claude-tab-close]'))closeTab(tool)
else activeTab=id
schedule()
})
list.append(row)
}
paneMenu.append(list)
const rect=tabsMore.getBoundingClientRect()
paneMenu.style.top=(rect.bottom+4)+'px'
paneMenu.style.left=Math.max(8,Math.min(rect.left,win.innerWidth-276))+'px'
tabsMore.setAttribute('aria-expanded','true')
doc.body.append(paneMenu)
list.querySelector('button')?.focus()
}
const closeTab=tool=>{
if(openPanes().length===1){
root.setAttribute('data-claude-empty-after-close','')
win.setTimeout(()=>root.removeAttribute('data-claude-empty-after-close'),2000)
}
toggle(tool)
}
const paneName=id=>{
if(id!=='browser')return toolById(id).label
const tab=doc.querySelector("[data-claude-browser-strip] [role='tab'][aria-selected='true'][data-tree-tab^='preview-tile:url:']")
if(!tab||tab.hasAttribute('data-claude-blank'))return skinText('new-tab')
return tab.querySelector('.truncate')?.textContent.trim()||skinText('new-tab')
}
const tabChip=id=>{
const tool={...toolById(id),label:paneName(id)}
const chip=doc.createElement('button')
chip.type='button'
chip.dataset.claudeSideTab=id
chip.setAttribute('role','tab')
chip.setAttribute('aria-selected',id===activeTab?'true':'false')
chip.tabIndex=id===activeTab?0:-1
const label=doc.createElement('span')
label.textContent=tool.label
const close=claudeGlyph(doc,CLAUDE_PANE_ICONS.close)
close.dataset.claudeTabClose=''
close.setAttribute('aria-label',skinText('close-named',tool.label))
chip.append(claudeGlyph(doc,CLAUDE_PANE_ICONS[tool.icon]),label,close)
chip.addEventListener('click',event=>{
if(event.target.closest?.('[data-claude-tab-close]'))closeTab(tool)
else{
activeTab=id
if(root.hasAttribute('data-claude-expanded')&&EXPAND_TARGETS[id])root.setAttribute('data-claude-expanded',EXPAND_TARGETS[id])
}
schedule()
})
chip.addEventListener('keydown',event=>{
if(event.key==='Delete'){
event.preventDefault()
const closedAt=[...tabList.querySelectorAll('[data-claude-side-tab]')].indexOf(chip)
closeTab(tool)
schedule()
win.requestAnimationFrame(()=>{
if(disposed)return
const chips=[...(tabList?.querySelectorAll('[data-claude-side-tab]')||[])].filter(other=>other.dataset.claudeSideTab!==id)
const neighbour=chips[closedAt]||chips[closedAt-1]||panelToggle
neighbour?.focus()
})
return
}
if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
const chips=[...tabList.querySelectorAll('[data-claude-side-tab]')]
const next=chips[(chips.indexOf(chip)+(event.key==='ArrowRight'?1:-1)+chips.length)%chips.length]
event.preventDefault()
for(const other of chips)other.tabIndex=other===next?0:-1
next.focus()
})
return chip
}
let floatAt=null
let floatSize=null
const followPointer=onMove=>{
const swallow=event=>event.stopImmediatePropagation()
const stop=event=>{
event.stopImmediatePropagation()
doc.removeEventListener('pointermove',onMove,true)
doc.removeEventListener('pointerup',stop,true)
doc.addEventListener('mouseup',swallow,true)
doc.addEventListener('click',swallow,true)
win.setTimeout(()=>{doc.removeEventListener('mouseup',swallow,true);doc.removeEventListener('click',swallow,true)})
}
doc.addEventListener('pointermove',onMove,true)
doc.addEventListener('pointerup',stop,true)
}
const onFloatDrag=event=>{
if(event.button!==0||!floating)return
const floatingCard=event.target.closest?.('[data-claude-floating-terminal]')
const box=floatingCard?.getBoundingClientRect()
if(event.target===floatingCard&&event.clientX>box.right-16&&event.clientY>box.bottom-16){
event.preventDefault()
event.stopImmediatePropagation()
const dw=box.right-event.clientX,dh=box.bottom-event.clientY
followPointer(moved=>{floatSize={width:moved.clientX+dw-box.left,height:moved.clientY+dh-box.top};schedule()})
return
}
const header=event.target.closest?.('[data-claude-floating-terminal] > [data-tree-group] > [data-panel-header]')
if(!header||event.target.closest('button'))return
event.preventDefault()
event.stopImmediatePropagation()
const card=header.closest('[data-claude-floating-terminal]').getBoundingClientRect()
const dx=event.clientX-card.left,dy=event.clientY-card.top
followPointer(moved=>{floatAt={x:moved.clientX-dx,y:moved.clientY-dy};schedule()})
}
doc.addEventListener('pointerdown',onFloatDrag,true)
offs.push(()=>doc.removeEventListener('pointerdown',onFloatDrag,true))
const labelDock=on=>{
const toggle=doc.querySelector("[data-tree-group='grp-terminal'] [data-claude-terminal-action='expand']")
if(!toggle)return
setAttributeIfChanged(toggle,'aria-label',skinText(on?'Dock terminal':'Expand terminal'))
setAttributeIfChanged(toggle,'title',toggle.getAttribute('aria-label'))
}
const setFloating=on=>{
floating=on
if(!on)labelDock(false)
if(on){groupWrap('grp-terminal')?.setAttribute('data-claude-floating-terminal','');root.setAttribute('data-claude-terminal-float','')}
else{
doc.querySelectorAll('[data-claude-floating-terminal]').forEach(node=>node.removeAttribute('data-claude-floating-terminal'))
root.removeAttribute('data-claude-terminal-float')
if(toolById('terminal')&&isOpen(toolById('terminal')))activeTab='terminal'
}
}
const onDock=event=>{
if(!floating||!event.target.closest?.("[data-claude-floating-terminal] [data-claude-terminal-action='expand']"))return
event.preventDefault()
event.stopPropagation()
setFloating(false)
schedule()
}
doc.addEventListener('click',onDock,true)
offs.push(()=>{doc.removeEventListener('click',onDock,true);setFloating(false)})
const TAB_HIDDEN='data-claude-tab-hidden'
const LIFTED='data-claude-lifted-tabs',BARE='data-claude-bare-header',LIFTED_ACTIONS='data-claude-lifted-actions',FRAME='data-claude-panel-frame',PANE='data-claude-panel-pane'
offs.push(()=>{
root.removeAttribute(FRAME)
doc.querySelectorAll('['+PANE+']').forEach(node=>node.removeAttribute(PANE))
root.style.removeProperty('--cs-panel-width')
doc.querySelectorAll('[data-claude-picker-room]').forEach(node=>node.removeAttribute('data-claude-picker-room'))
doc.querySelectorAll('['+LIFTED+'], ['+BARE+'], ['+LIFTED_ACTIONS+']').forEach(node=>{node.removeAttribute(LIFTED);node.removeAttribute(BARE);node.removeAttribute(LIFTED_ACTIONS)})
root.style.removeProperty('--cs-lifted-actions-right')
root.style.removeProperty('--cs-lifted-left')
root.style.removeProperty('--cs-lifted-max')
root.style.removeProperty('--cs-lifted-icon')
root.style.removeProperty('--cs-float-top')
})
const liftableTabs=now=>{
if(!activeTab||(floating&&activeTab==='terminal'))return null
const wrap=({review:now.review,files:now.files,terminal:now.terminal,browser:now.preview})[activeTab]
const zone=wrap?.querySelector("[data-tree-group]:not([data-pane-host])")
return zone?.querySelector(":scope > [data-panel-header] [role='tablist']")||null
}
offs.push(()=>{doc.querySelectorAll('['+TAB_HIDDEN+'], [data-claude-float-fold]').forEach(node=>{node.removeAttribute(TAB_HIDDEN);node.removeAttribute('data-claude-float-fold')});root.removeAttribute('data-claude-terminal-parked')})
const applyTabs=()=>{
for(const node of doc.querySelectorAll('['+TAB_HIDDEN+']'))node.removeAttribute(TAB_HIDDEN)
const terminal=toolById('terminal')
if(floating&&!(terminal&&isOpen(terminal)))setFloating(false)
if(floating){const wrap=groupWrap('grp-terminal');if(wrap&&!wrap.hasAttribute('data-claude-floating-terminal'))wrap.setAttribute('data-claude-floating-terminal','');labelDock(true)}
const open=openPanes().map(tool=>tool.id).filter(id=>!(floating&&id==='terminal'))
const expandedTool=Object.keys(EXPAND_TARGETS).find(id=>EXPAND_TARGETS[id]===root.getAttribute('data-claude-expanded'))
if(expandedTool&&open.includes(expandedTool)){
if(!tabOrder.includes(expandedTool))tabOrder.push(expandedTool)
activeTab=expandedTool
}else{
for(const id of open)if(!tabOrder.includes(id)){tabOrder.push(id);activeTab=id}
tabOrder=tabOrder.filter(id=>open.includes(id))
if(!tabOrder.includes(activeTab))activeTab=tabOrder[tabOrder.length-1]??null
}
let now=layout()
if(tabOrder.length<2&&!floating){root.removeAttribute('data-claude-terminal-parked');doc.querySelectorAll('[data-claude-float-fold]').forEach(node=>node.removeAttribute('data-claude-float-fold'));return now}
const hide=node=>{if(node?.matches('[data-tree-split] > div')&&!node.hasAttribute(TAB_HIDDEN))node.setAttribute(TAB_HIDDEN,'')}
const wrapperOf=id=>({review:now.review,files:now.files,terminal:now.terminal,browser:now.preview})[id]
for(const id of tabOrder)if(id!==activeTab)hide(wrapperOf(id))
const parked=tabOrder.includes('terminal')&&activeTab!=='terminal'&&!floating
if(root.hasAttribute('data-claude-terminal-parked')!==parked)root.toggleAttribute('data-claude-terminal-parked',parked)
const inRail=activeTab==='review'||activeTab==='files'
if(!inRail)hide(now.rail)
const fold=floating&&!inRail&&now.column?.matches('[data-tree-split] > div')?now.column:null
for(const node of doc.querySelectorAll('[data-claude-float-fold]'))if(node!==fold)node.removeAttribute('data-claude-float-fold')
if(fold){if(!fold.hasAttribute('data-claude-float-fold'))fold.setAttribute('data-claude-float-fold','')}
else if(activeTab==='browser'||toolById(activeTab)?.skin)hide(now.column)
now=layout()
return now
}
const openPaneMenu=()=>{
paneMenu=doc.createElement('div')
paneMenu.dataset.claudePanePicker='menu'
paneMenu.setAttribute('role','menu')
paneMenu.setAttribute('aria-label',skinText('add-panel'))
const list=pickerList()
paneMenu.append(list)
const rect=addPane.getBoundingClientRect()
paneMenu.style.top=(rect.bottom+4)+'px'
paneMenu.style.left=Math.max(8,Math.min(rect.left,win.innerWidth-276))+'px'
addPane.setAttribute('aria-expanded','true')
doc.body.append(paneMenu)
list.querySelector('button:not([aria-disabled])')?.focus()
}
const togglePanel=()=>{
closePaneMenu()
if(picker){closePicker();return}
const open=openPanes()
if(open.length){
lastOpen=open.map(tool=>tool.id)
for(const tool of open)toggle(tool)
return
}
const again=tools.filter(tool=>lastOpen.includes(tool.id))
lastOpen=[]
if(again.length){
for(const tool of again)toggle(tool)
win.setTimeout(()=>{if(!disposed&&!picker&&!openPanes().length)openPicker()},600)
return
}
openPicker()
}
const onPickerPointer=event=>{
const target=event.target
if(paneMenu&&!paneMenu.contains(target)&&!addPane?.contains(target)&&!tabsMore?.contains(target))closePaneMenu()
const details=target?.closest?.("[data-claude-pane-tool='details'], [data-claude-details]")
if(picker&&!details&&!picker.contains(target)&&!panelToggle?.contains(target)&&!addPane?.contains(target)&&!paneMenu?.contains(target))closePicker()
}
const onLiftedClose=event=>{
if(!event.target.closest?.("[data-claude-lifted-tabs] [role='tab'][data-tree-tab='terminal'] > span[data-claude-has~='tab-close']"))return
event.preventDefault()
event.stopImmediatePropagation()
if(event.type==='click'){toggle(toolById('terminal'));schedule()}
}
const expandWatch=new win.MutationObserver(()=>schedule())
expandWatch.observe(root,{attributes:true,attributeFilter:['data-claude-expanded']})
offs.push(()=>expandWatch.disconnect())
for(const type of['pointerdown','mousedown','click']){
doc.addEventListener(type,onLiftedClose,true)
offs.push(()=>doc.removeEventListener(type,onLiftedClose,true))
}
const onPickerKey=event=>{
moveMenuFocus(paneMenu||picker,event)
if(event.key!=='Escape')return
if(paneMenu){event.preventDefault();closePaneMenu();addPane?.focus();return}
if(picker){event.preventDefault();closePicker();panelToggle?.focus()}
}
doc.addEventListener('pointerdown',onPickerPointer,true)
doc.addEventListener('keydown',onPickerKey,true)
offs.push(()=>{
doc.removeEventListener('pointerdown',onPickerPointer,true)
doc.removeEventListener('keydown',onPickerKey,true)
closePaneMenu()
closePicker()
})
const JOBS_PANE='hermes-bots:routines'
const jobsTab=()=>doc.querySelector("[role='tab'][data-tree-tab='"+JOBS_PANE+"']")
const jobsOpen=tab=>Boolean(tab)&&tab.getAttribute('data-vertical')!=='true'&&Boolean(tab.closest('[data-zone-tabstrip]'))
const botsView=()=>doc.querySelector("[role='tab'][data-tree-tab='hermes-bots:pane'][aria-selected='true']")
const toggleJobs=()=>{
const tab=jobsTab()
if(tab&&jobsOpen(tab)){tab.closest('[data-zone-tabstrip]').querySelector(localizedLabels("button[aria-label='Minimize']"))?.click();return}
if(tab){tab.click();return}
try{undismissPane?.(JOBS_PANE)}catch{}
try{revealPane?.(JOBS_PANE)}catch{}
}
const placeJobs=()=>{
if(!jobs)return
const tab=jobsTab()
const display=tab||botsView()?'':'none'
if(jobs.style.display!==display)jobs.style.display=display
setActive(jobs,jobsOpen(tab))
const rail=tab&&!jobsOpen(tab)?tab.closest('[data-tree-group]')?.parentElement:null
for(const node of doc.querySelectorAll('[data-claude-plugin-rail]'))if(node!==rail)node.removeAttribute('data-claude-plugin-rail')
if(rail&&!rail.hasAttribute('data-claude-plugin-rail'))rail.setAttribute('data-claude-plugin-rail','')
}
offs.push(()=>doc.querySelectorAll('[data-claude-plugin-rail]').forEach(node=>node.removeAttribute('data-claude-plugin-rail')))
const PLUGIN_PANES_OFF_KEY='claude-chat-look.plugin-panes.off'
let panesOff=new Set()
try{panesOff=new Set(JSON.parse(readSkinStoredText(win,PLUGIN_PANES_OFF_KEY)||'[]'))}catch{}
const saveOff=()=>writeSkinStoredText(win,PLUGIN_PANES_OFF_KEY,JSON.stringify([...panesOff]))
const pluginButtons=new Map()
const isPluginPane=id=>id==='logs'||(id.includes(':')&&!/^[\w-]+-tile:/.test(id))
const zoneOf=id=>doc.querySelector('[data-tree-group="'+win.CSS.escape(id)+'"]:not([data-pane-host])')
let treeText=null,treeGroups=[]
const layoutGroups=()=>{
let key='hermes.desktop.layoutTree.v2',raw=null
try{
if(/simple/.test(win.localStorage?.getItem('hermes.desktop.interfaceMode.v1')||''))key+='.simple'
raw=win.localStorage?.getItem(key)
}catch{}
if(key+raw===treeText)return treeGroups
treeText=key+raw
treeGroups=[]
try{
const walk=node=>{if(node?.type==='group')treeGroups.push(node);else for(const child of node?.children||[])walk(child)}
if(raw)walk(JSON.parse(raw))
}catch{treeGroups=[]}
return treeGroups
}
const drawn=new Map()
const paneDrawn=(id,group)=>{
let verdict
const zone=zoneOf(group.id)
if(doc.querySelector("[role='tab'][data-tree-tab='"+win.CSS.escape(id)+"']"))verdict=true
else if(!zone||group.minimized)return drawn.get(id)??true
else if(!zone.querySelector('[data-zone-body="'+win.CSS.escape(group.id)+'"]'))verdict=false
else if(group.panes.length===1)verdict=true
else if(zone.querySelector('[data-zone-tabstrip]'))verdict=false
else verdict=Boolean(paneAtom(id)?.get())
drawn.set(id,verdict)
return verdict
}
const pluginPanes=()=>{
let decisions=null
try{decisions=pluginDecisions?.get?.()||null}catch{}
const panes=[]
for(const group of layoutGroups()){
if(group.id==='grp-sessions'||!Array.isArray(group.panes))continue
for(const id of group.panes){
if(typeof id!=='string'||!isPluginPane(id)||id===JOBS_PANE)continue
if(decisions&&decisions[id.slice(0,id.indexOf(':'))]===false)continue
if(!paneDrawn(id,group))continue
panes.push({id,group})
}
}
return panes
}
const paneTitle=(id,group)=>{
const tab=doc.querySelector("[role='tab'][data-tree-tab='"+win.CSS.escape(id)+"']")
const fromTab=tab?.querySelector('.truncate')?.textContent.trim()||tab?.textContent.trim()
if(fromTab)return fromTab
if(group.panes.length===1){
const menuLabel=doc.querySelector('[data-zone-body="'+win.CSS.escape(group.id)+'"]')?.getAttribute('aria-label')||''
const named=hermesLabelArgument(menuLabel,'Zone options for \u0000','zones.zoneMenuLabel')
if(named)return named
}
const plugin=id.slice(0,id.indexOf(':'))
return plugin.charAt(0).toUpperCase()+plugin.slice(1)
}
const PLUGIN_PANE_ICONS_KEY='claude-chat-look.plugin-pane-icons'
let paneIcons={}
try{paneIcons=JSON.parse(readSkinStoredText(win,PLUGIN_PANE_ICONS_KEY)||'{}')||{}}catch{}
const paneIcon=id=>{
const plugin=id.slice(0,id.indexOf(':'))
const row=doc.querySelector('[data-tour^="sidebar-nav-'+win.CSS.escape(plugin)+':"]')?.closest('button')
const name=[...(row?.querySelector('i.codicon')?.classList||[])].find(name=>name.startsWith('codicon-')&&name!=='codicon-modifier-spin')
if(name&&paneIcons[plugin]!==name.slice('codicon-'.length)){
paneIcons[plugin]=name.slice('codicon-'.length)
writeSkinStoredText(win,PLUGIN_PANE_ICONS_KEY,JSON.stringify(paneIcons))
}
return paneIcons[plugin]||'layout-sidebar-right'
}
const hideable=group=>group.panes.every(pane=>typeof pane==='string'&&isPluginPane(pane))
const pluginShown=(id,group)=>{
if(panesOff.has(id)||group.minimized)return false
const atom=paneAtom(id)
if(atom)return Boolean(atom.get())
const zone=zoneOf(group.id)
return Boolean(zone&&zone.getBoundingClientRect().width>0)
}
const togglePlugin=id=>{
const entry=pluginPanes().find(pane=>pane.id===id)
if(!entry)return
if(pluginShown(id,entry.group)){
if(hideable(entry.group)){panesOff.add(id);saveOff()}
return
}
panesOff.delete(id)
saveOff()
doc.querySelector("[role='tab'][data-tree-tab='"+win.CSS.escape(id)+"']")?.click()
try{undismissPane?.(id)}catch{}
try{revealPane?.(id)}catch{}
}
const placePluginPanes=()=>{
if(!group||!more)return
const panes=pluginPanes()
const ids=new Set(panes.map(pane=>pane.id))
for(const[id,element]of pluginButtons)if(!ids.has(id)){element.remove();pluginButtons.delete(id)}
const hidden=new Set()
for(const{id,group:zone}of panes){
if(panesOff.has(id)&&!hideable(zone)){panesOff.delete(id);saveOff()}
let element=pluginButtons.get(id)
const icon=paneIcon(id)
if(!element||element.dataset.claudePluginIcon!==icon){
const next=button(more,icon,'')
next.dataset.claudePaneTool='plugin'
next.dataset.claudePluginPane=id
next.dataset.claudePluginIcon=icon
next.addEventListener('click',()=>{togglePlugin(id);schedule()})
if(element)element.replaceWith(next)
element=next
pluginButtons.set(id,element)
}
const label=paneTitle(id,zone)
if(element.getAttribute('aria-label')!==label){element.setAttribute('aria-label',label);element.title=label}
setActive(element,pluginShown(id,zone))
if(zone.panes.every(pane=>isPluginPane(pane)&&(panesOff.has(pane)||!ids.has(pane)))){
const wrapper=zoneOf(zone.id)?.parentElement
if(wrapper&&wrapper.matches('[data-tree-split] > div'))hidden.add(wrapper)
}
}
const order=[...ids]
let anchor=more
for(let at=order.length-1;at>=0;at--){
const element=pluginButtons.get(order[at])
if(element.nextElementSibling!==anchor)group.insertBefore(element,anchor)
anchor=element
}
for(const node of doc.querySelectorAll('[data-claude-plugin-off]'))if(!hidden.has(node))node.removeAttribute('data-claude-plugin-off')
for(const node of hidden)if(!node.hasAttribute('data-claude-plugin-off'))node.setAttribute('data-claude-plugin-off','')
}
offs.push(()=>doc.querySelectorAll('[data-claude-plugin-off]').forEach(node=>node.removeAttribute('data-claude-plugin-off')))
let shownThisPass=null
const isShown=selector=>{
if(shownThisPass?.has(selector))return shownThisPass.get(selector)
const result=[...doc.querySelectorAll(selector)].some(node=>{
const rect=node.getBoundingClientRect()
if(!(rect.width>0&&rect.height>0))return false
return typeof node.checkVisibility==='function'?node.checkVisibility({visibilityProperty:true}):true
})
shownThisPass?.set(selector,result)
return result
}
const run=action=>{
const result=runAction(action)
if(result&&result.ok===false)console.warn('[claude-chat-look] '+action+' refused',result.error)
return!(result&&result.ok===false)
}
const press=selector=>{
const native=doc.querySelector(selector)
if(!native)return false
native.click()
return true
}
const chord=keys=>{
if(!keys)return false
doc.dispatchEvent(new win.KeyboardEvent('keydown',{...keys,bubbles:true,cancelable:true}))
return true
}
const atoms=new Map()
const paneAtom=id=>{
if(!id||typeof paneVisibility!=='function')return null
if(!atoms.has(id)){
let atom=null
try{atom=paneVisibility(id)}catch{ /* Older hosts: DOM fallback. */}
atoms.set(id,typeof atom?.get==='function'?atom:null)
if(atom?.subscribe)try{const off=atom.subscribe(schedule);if(typeof off==='function')offs.push(off)}catch{}
}
return atoms.get(id)
}
const claimed=tool=>{
const atom=paneAtom(tool.pane)
return atom?Boolean(atom.get()):null
}
const isOpen=tool=>tool.skin?skinPanes.isOpen(tool.id):tool.side
?!(tool.id==='files'&&filesHidden())&&(isShown(tool.shown)||
(tool.id==='files'&&root.getAttribute('data-claude-files-view')==='file'))
:claimed(tool)!==false&&isShown(tool.shown)
const sideTools=()=>tools.filter(tool=>tool.side)
const sideFolded=()=>{
try{
const simple=/simple/.test(win.localStorage?.getItem('hermes.desktop.interfaceMode.v1')||'')
return(JSON.parse(win.localStorage?.getItem('hermes.desktop.collapsedTreeSides.v1'+(simple?'.simple':''))||'[]')||[]).includes('right')
}catch{return false}
}
const terminalStore=()=>{
const container=doc.getElementById('root')
const key=container&&Object.keys(container).find(name=>name.startsWith('__reactContainer$'))
const isStore=value=>value&&typeof value.get==='function'&&typeof value.listen==='function'&&typeof value.set==='function'
const stack=key?[container[key]]:[]
while(stack.length){
const fiber=stack.pop()
if(typeof fiber.type==='function'){
const stores=[]
for(let hook=fiber.memoizedState;hook&&stores.length<3;hook=hook.next){
const memo=hook.memoizedState
if(Array.isArray(memo)&&memo.length===2&&typeof memo[0]==='function'&&Array.isArray(memo[1])&&isStore(memo[1][0]))stores.push(memo[1][0])
}
if(stores.length===2&&stores[0].get()?.nodeType===1&&typeof stores[1].get()==='boolean')return stores[1]
}
if(fiber.sibling)stack.push(fiber.sibling)
if(fiber.child)stack.push(fiber.child)
}
return null
}
let termStore=null
const resync=tool=>{
try{
if(tool.id==='terminal'){
const store=termStore||(termStore=terminalStore())
if(store&&store.get()===false)store.set(true)
}
}catch{termStore=null /* The plain close below still runs. */}
}
let reviewOffFlag=null
const setPane=(tool,on)=>{
if(tool.id==='files'){setFilesHidden(!on);return true}
if(isOpen(tool)===on)return true
if(!on)resync(tool)
if(!on&&tool.id==='review'){
if(!hasWorkspace())return true
const done=run(tool.action)
win.setTimeout(()=>{
if(!disposed&&isShown(tool.shown)){reviewOffFlag=claimed(tool);root.setAttribute('data-claude-review-off','');schedule()}
},300)
return done
}
if(on&&tool.id==='review'&&root.hasAttribute('data-claude-review-off')){
root.removeAttribute('data-claude-review-off')
if(isShown(tool.shown))return true
}
if(tool.action)return run(tool.action)
return press(tool.native)||chord(tool.chord)
}
const toggle=tool=>{
if(tool.skin){
const open=skinPanes.isOpen(tool.id)
skinPanes.setOpen(tool.id,!open)
if(!open)activeTab=tool.id
return true
}
const open=isOpen(tool)
if((tool.id==='review'||tool.id==='files')&&!open&&!hasWorkspace())return false
if(!tool.side){
if(open&&tool.closeAction)return run(tool.closeAction)
return run(tool.action)
}
if(open)return setPane(tool,false)
const showOnlyThisSidePane=()=>{for(const other of sideTools())setPane(other,other===tool)}
const showWhenSettled=()=>whenSideSettled(()=>{unfoldingSide=false;showOnlyThisSidePane()})
if(!sideFolded()){
const shownDone=setPane(tool,true)
afterFrames(6,()=>{
if(disposed||unfoldingSide||!shownDone||sideTools().some(isOpen)||!sideColumnFolded())return
unfoldingSide=true
if(run('view.toggleRightSidebar'))showWhenSettled()
else unfoldingSide=false
})
return shownDone
}
if(tool.id==='files')setFilesHidden(false)
let done=true
if(!unfoldingSide){
unfoldingSide=true
done=run(tool.id==='files'?tool.action:'view.toggleRightSidebar')
}
showWhenSettled()
return done
}
let unfoldingSide=false
const afterFrames=(count,done)=>win.requestAnimationFrame(()=>count>1?afterFrames(count-1,done):done())
const sideColumnWidth=()=>{
const column=sideColumn()
return shown(column)?column.getBoundingClientRect().width:0
}
const sideColumnFolded=()=>{
const column=sideColumn()
return Boolean(column)&&(!sideColumnWidth()||/flex:\s*0 0 1\.75rem/.test(column.getAttribute('style')||''))
}
const whenSideSettled=done=>{
let settleFrame=0,capTimer=0,lastWidth=-1,finished=false
const foldedWidth=sideColumnWidth()
const finish=()=>{
if(finished)return
finished=true
win.cancelAnimationFrame(settleFrame)
win.clearTimeout(capTimer)
if(!disposed)done()
}
const measure=()=>{
const width=sideColumnWidth()
if(width>0&&width!==foldedWidth&&width===lastWidth){finish();return}
lastWidth=width
settleFrame=win.requestAnimationFrame(measure)
}
capTimer=win.setTimeout(finish,450)
settleFrame=win.requestAnimationFrame(measure)
}
let lastSide=[]
const toggleSide=()=>{
const open=sideTools().filter(isOpen)
if(open.length){
lastSide=open.map(tool=>tool.id)
for(const tool of open)setPane(tool,false)
}else{
const wanted=lastSide.length?lastSide:['files']
for(const tool of sideTools().filter(tool=>wanted.includes(tool.id)))toggle(tool)
}
schedule()
}
const SIZES_KEY='claude-chat-look.pane-sizes'
const SIDE_MIN=320,CONVERSATION_MIN=320,RAIL_PANE_MIN=200,TERMINAL_MIN=120,RAIL_MIN=160
const SIDEBAR_MIN=200,SIDEBAR_MAX=420
const sizes={zones:{},sidebar:0,side:0,preview:0,rail:0,terminal:0,tree:0,narrowTree:false,wideTreeHidden:false,treeOff:false}
try{Object.assign(sizes,JSON.parse(readSkinStoredText(win,SIZES_KEY)||'{}'))}catch{}
if(sizes.sidebar>0)sizes.sidebar=Math.min(Math.max(sizes.sidebar,SIDEBAR_MIN),SIDEBAR_MAX)
try{
const legacy=Number(readSkinStoredText(win,'claude-chat-look.side-width'))
if(!sizes.side&&legacy>0)sizes.side=legacy
if(sizes.side||sizes.preview)sizes.side=sizes.preview=sizes.side||sizes.preview
}catch{}
const saveSizes=()=>writeSkinStoredText(win,SIZES_KEY,JSON.stringify(sizes))
const shown=node=>Boolean(node)&&node.getAttribute('style')?.includes('display: none')!==true&&node.checkVisibility?.()!==false&&!node.closest('[data-claude-tab-hidden]')
const groupWrap=id=>doc.querySelector(`[data-tree-group='${id}']:not([data-pane-host])`)?.parentElement||null
const sideColumn=()=>{
const group=['grp-terminal','grp-review','grp-files'].map(id=>doc.querySelector(`[data-tree-group='${id}']:not([data-pane-host])`)).find(Boolean)
let node=group?.parentElement
while(node?.parentElement){
const split=node.parentElement
if(split.matches('[data-tree-split]')&&split.querySelector(":scope > div > [data-tree-group='grp-main'], :scope > div > [data-tree-group='grp-sessions']"))return node
node=split.parentElement
}
return null
}
const sessionsColumn=()=>{
const wrap=groupWrap('grp-sessions')
if(!wrap?.parentElement?.matches('[data-tree-split]'))return null
const style=wrap.getAttribute('style')||''
return /display:\s*none|flex:\s*0 0/.test(style)?null:wrap
}
const isRtlLayout=()=>root.dir==='rtl'
const sessionsLeft=wrap=>{
const main=groupWrap('grp-main')
if(!main)return true
const before=Boolean(wrap.compareDocumentPosition(main)&win.Node.DOCUMENT_POSITION_FOLLOWING)
return isRtlLayout()?!before:before
}
const sashBetween=(before,after,axis)=>{
if(!before||!after)return null
const edge=axis==='x'?after.getBoundingClientRect().left:after.getBoundingClientRect().top
return[...after.children,...before.children].find(node=>{
if(!node.matches("[role='separator']"))return false
const box=node.getBoundingClientRect()
return Math.abs((axis==='x'?box.left+box.width / 2:box.top+box.height / 2)-edge)<12
})||null
}
const layout=()=>{
const column=sideColumn()
const review=groupWrap('grp-review'),files=groupWrap('grp-files'),terminal=groupWrap('grp-terminal')
const rail=review?.parentElement?.parentElement||files?.parentElement?.parentElement||null
const railOpen=[review,files].some(wrap=>shown(wrap)&&wrap.getBoundingClientRect().width>0)
const terminalOpen=shown(terminal)&&terminal.getBoundingClientRect().height>0
const main=groupWrap('grp-main')
const holdsPreview=node=>[...node.querySelectorAll('[data-tree-group]:not([data-pane-host])')].some(group=>
doc.querySelector('[data-zone-tabstrip="'+win.CSS.escape(group.getAttribute('data-tree-group')||'')+'"] [role="tab"][data-tree-tab^="preview-tile:"]'))
const folded=node=>/flex:\s*0 0 1\.75rem/.test(node.getAttribute('style')||'')
const preview=[...(main?.parentElement?.children||[])].find(node=>node!==main&&node!==column&&node.tagName==='DIV'&&
!node.querySelector("[data-tree-group='grp-sessions']")&&holdsPreview(node)&&!folded(node)&&
((shown(node)&&node.getBoundingClientRect().width>0)||(node.hasAttribute('data-claude-preview-column')&&root.getAttribute('data-claude-files-view')==='tree')))||null
return{
column,review,files,terminal,rail,railOpen,terminalOpen,main,preview,
bothRail:shown(review)&&shown(files)&&review.getBoundingClientRect().width>0&&files.getBoundingClientRect().width>0
}
}
const clamp=(value,min,max)=>Math.round(Math.min(Math.max(value,min),Math.max(min,max)))
const sessionsUsed=()=>{
const r=doc.querySelector("[data-tree-group='grp-sessions']")?.getBoundingClientRect()
return!r||r.width<=0?0:r.left>win.innerWidth / 2?Math.max(0,win.innerWidth-r.left):Math.max(0,r.right)
}
const columnMax=other=>win.innerWidth-sessionsUsed()-
CONVERSATION_MIN-(other&&shown(other)?other.getBoundingClientRect().width:0)
const sideMax=(state=layout())=>columnMax(root.hasAttribute('data-claude-file-joined')||root.hasAttribute('data-claude-file-over')?null:state.preview)
const previewMax=(state=layout())=>columnMax(state.column)
const FILES_SPLIT_MIN=400,CARD_DEFAULT=320,TREE_DEFAULT=240,TREE_MIN=160
let lastFileTab='',hadFileTabs=false,cachedCapRight=-1,cachedCardWidth=CARD_DEFAULT,lastCapWidth=0
const captionRight=()=>{
if(cachedCapRight>=0&&lastCapWidth===win.innerWidth)return cachedCapRight
lastCapWidth=win.innerWidth
const c=doc.querySelector("[data-titlebar-cluster='right']")
if(!c)return 0
cachedCapRight=Math.max(0,Math.round(win.innerWidth-c.getBoundingClientRect().right))
return cachedCapRight
}
const cardWidth=()=>{
const cap=captionRight(),minW=cap>40?Math.min(SIDE_MIN+cap,460):SIDE_MIN
cachedCardWidth=clamp(sizes.side||Math.max(CARD_DEFAULT,minW),minW,columnMax(null))
return cachedCardWidth
}
const treeWidth=()=>clamp(sizes.tree||TREE_DEFAULT,TREE_MIN,cardWidth()-TREE_MIN)
const setVar=(name,value)=>{if(root.style.getPropertyValue(name)!==value)value?root.style.setProperty(name,value):root.style.removeProperty(name)}
const applySizes=(now=layout())=>{
const card=cardWidth(),tree=clamp(sizes.tree||TREE_DEFAULT,TREE_MIN,card-TREE_MIN)
const detached=root.hasAttribute('data-claude-file-joined')||root.hasAttribute('data-claude-file-over')
let side,preview
if(!detached&&sizes.side&&sizes.preview&&shown(now.column)&&now.preview){
const room=columnMax(null)
side=clamp(sizes.side,SIDE_MIN,room-SIDE_MIN)
preview=clamp(sizes.preview,SIDE_MIN,room-side)
}else{
side=sizes.side?clamp(sizes.side,SIDE_MIN,sideMax(now)):0
preview=sizes.preview?clamp(sizes.preview,SIDE_MIN,previewMax(now)):0
}
setVar('--cs-rail-width',sizes.sidebar?sizes.sidebar+'px':'')
setVar('--cs-files-card',card+'px')
setVar('--cs-files-tree',tree+'px')
setVar('--cs-files-tree-wide',clamp(sizes.tree||TREE_DEFAULT,TREE_MIN,600)+'px')
setVar('--cs-side-width',side?side+'px':'')
setVar('--cs-preview-width',preview?preview+'px':'')
if(sizes.rail)setVar('--cs-rail-split',sizes.rail+'%')
else setVar('--cs-rail-split','')
if(sizes.terminal)setVar('--cs-terminal-height',sizes.terminal+'px')
else setVar('--cs-terminal-height','')
}
applySizes()
offs.push(()=>['--cs-rail-width','--cs-side-width','--cs-preview-width','--cs-rail-split','--cs-terminal-height','--cs-files-card','--cs-files-tree','--cs-files-tree-wide'].forEach(name=>root.style.removeProperty(name)))
const onTreeToggle=()=>{
const view=root.getAttribute('data-claude-files-view')
if(!view||view==='empty'||view==='split')sizes.treeOff=!sizes.treeOff
else if(view==='both')sizes.wideTreeHidden=true
else if(view==='tree')sizes.narrowTree=false
else if(!root.hasAttribute('data-claude-file-over')&&(root.getAttribute('data-claude-expanded')==='files'||cardWidth()>=FILES_SPLIT_MIN))sizes.wideTreeHidden=false
else sizes.narrowTree=true
saveSizes()
schedule()
}
root.addEventListener('claude-tree-toggle',onTreeToggle)
offs.push(()=>{root.removeEventListener('claude-tree-toggle',onTreeToggle);root.removeAttribute('data-claude-files-view')})
const setFlag=(name,on)=>{if(on!==root.hasAttribute(name))on?root.setAttribute(name,''):root.removeAttribute(name)}
offs.push(()=>['data-claude-rail-open','data-claude-terminal-open','data-claude-rail-both','data-claude-file-joined','data-claude-file-over'].forEach(name=>root.removeAttribute(name)))
const ZONE_MIN=200
let zoneSashes=new Map()
const zoneColumns=state=>{
const main=state.main
if(!main?.parentElement)return[]
const after=[...main.parentElement.children].slice([...main.parentElement.children].indexOf(main)+1)
return after.filter(node=>node.tagName==='DIV'&&node!==state.column&&node!==state.preview&&!node.matches("[role='separator']")&&
node.querySelector(':scope > [data-tree-group]:not([data-pane-host])')&&shown(node)&&node.getBoundingClientRect().width>0&&
!/flex:\s*0 0/.test(node.getAttribute('style')||''))
}
const zoneId=column=>column.querySelector(':scope > [data-tree-group]')?.getAttribute('data-tree-group')||''
const sizeZone=(column,width)=>{
const value=width?width+'px':''
if(column.style.getPropertyValue('--cs-zone-width')!==value)value?column.style.setProperty('--cs-zone-width',value):column.style.removeProperty('--cs-zone-width')
if(column.hasAttribute('data-claude-zone-sized')!==Boolean(width))column.toggleAttribute('data-claude-zone-sized',Boolean(width))
}
const placeZoneSizes=state=>{
const columns=zoneColumns(state)
for(const column of columns)sizeZone(column,sizes.zones?.[zoneId(column)]||0)
for(const node of doc.querySelectorAll('[data-claude-zone-sized]'))if(!columns.includes(node))sizeZone(node,0)
}
offs.push(()=>doc.querySelectorAll('[data-claude-zone-sized]').forEach(node=>sizeZone(node,0)))
const roomFor=(width,state)=>{
const main=state.main
if(!main)return width
const floor=Math.max(CONVERSATION_MIN,parseFloat(win.getComputedStyle(main).minWidth)||0)
return width+Math.max(0,main.getBoundingClientRect().width-floor)
}
const markSashes=()=>{
const state=layout()
applySizes(state)
setFlag('data-claude-rail-open',state.railOpen)
setFlag('data-claude-terminal-open',state.terminalOpen)
setFlag('data-claude-rail-both',state.bothRail)
if(state.column)setAttributeIfChanged(state.column,'data-claude-side-column','')
for(const node of doc.querySelectorAll('[data-claude-side-column]'))if(node!==state.column)node.removeAttribute('data-claude-side-column')
const activeTab=state.preview?.querySelector("[data-tree-group]:not([data-pane-host]) [role='tab'][data-tree-tab][aria-selected='true']")
const inlineShown=wrap=>Boolean(wrap)&&!/display:\s*none/.test(wrap.getAttribute('style')||'')
const filesOn=!filesHidden()&&inlineShown(state.files)&&inlineShown(state.column)
const reviewOn=inlineShown(state.review)
const terminalOn=inlineShown(state.terminal)&&!/flex:\s*0 0 auto/.test(state.terminal?.getAttribute('style')||'')
const fileTab=activeTab?.getAttribute('data-tree-tab')||''
const fileActive=Boolean(state.preview&&fileTab.startsWith('preview-tile:file:')&&filesOn)
const joined=Boolean(fileActive&&state.column&&state.preview.nextElementSibling===state.column&&!reviewOn&&!terminalOn)
setFlag('data-claude-file-joined',joined)
const over=fileActive&&!joined
setFlag('data-claude-file-over',over)
if(over){
const box=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host])")?.getBoundingClientRect()
if(box?.width)for(const[name,value]of[['x',box.left],['y',box.top],['w',box.width],['h',box.height]]){
const px=Math.round(value)+'px'
if(root.style.getPropertyValue('--cs-over-'+name)!==px)root.style.setProperty('--cs-over-'+name,px)
}
}
if(fileActive&&fileTab!==lastFileTab)sizes.narrowTree=false
lastFileTab=fileActive?fileTab:''
const fileTabs=doc.querySelectorAll("[role='tab'][data-tree-tab^='preview-tile:file:']").length
const browserAside=[...doc.querySelectorAll('aside[data-preview-browser]')].find(node=>node.checkVisibility?.({visibilityProperty:true}))
if(fileTabs)hadFileTabs=true
else{
const blank=browserAside&&/^about:blank$/.test(browserAside.querySelector(localizedLabels("input[aria-label='Address']"))?.value||'')
if(hadFileTabs&&blank){
const tabId='preview-tile:'+browserAside.getAttribute('data-preview-browser')
win.setTimeout(()=>{
const close=[...doc.querySelectorAll("[role='tab'][data-tree-tab]")].find(tab=>tab.getAttribute('data-tree-tab')===tabId)?.querySelector(localizedLabels("button[aria-label='Close']"))
if(!close)return
root.setAttribute('data-claude-pass-close','')
try{close.click()}finally{root.removeAttribute('data-claude-pass-close')}
},0)
}
hadFileTabs=false
}
const wide=root.getAttribute('data-claude-expanded')==='files'||cardWidth()>=FILES_SPLIT_MIN
const filesCard=doc.querySelector("[data-tree-group='grp-files']:not([data-pane-host])")
const filesWide=root.getAttribute('data-claude-expanded')==='files'||(filesCard?.getBoundingClientRect().width||0)>=FILES_SPLIT_MIN
const view=over?(sizes.narrowTree?'tree':'file')
:!joined?(!filesOn?'':sizes.treeOff?'empty':filesWide?'split':'')
:wide?(sizes.wideTreeHidden?'file':'both'):(sizes.narrowTree?'tree':'file')
if((root.getAttribute('data-claude-files-view')||'')!==view)view?root.setAttribute('data-claude-files-view',view):root.removeAttribute('data-claude-files-view')
if(state.preview)setAttributeIfChanged(state.preview,'data-claude-preview-column','')
for(const node of doc.querySelectorAll('[data-claude-preview-column]'))if(node!==state.preview)node.removeAttribute('data-claude-preview-column')
const roles=new Map()
const side=state.column&&sashBetween(state.column.previousElementSibling,state.column,'x')
const previewSash=state.preview&&sashBetween(state.preview.previousElementSibling,state.preview,'x')
if(joined){
const outer=view==='tree'?side:previewSash
if(outer)roles.set(outer,'card')
if(view==='both'&&side)roles.set(side,'tree')
}else{
if(side)roles.set(side,'side')
if(previewSash&&!over)roles.set(previewSash,'preview')
}
const sessions=sessionsColumn()
if(sessions){
const sidebarSash=sessionsLeft(sessions)?sashBetween(sessions,sessions.nextElementSibling,'x'):sashBetween(sessions.previousElementSibling,sessions,'x')
if(sidebarSash)roles.set(sidebarSash,'sidebar')
}
zoneSashes=new Map()
for(const column of zoneColumns(state)){
const sash=sashBetween(column.previousElementSibling,column,'x')
if(sash&&!roles.has(sash)){roles.set(sash,'zone');zoneSashes.set(sash,column)}
}
placeZoneSizes(state)
const railSash=state.bothRail&&sashBetween(state.review,state.files,'x')
if(railSash)roles.set(railSash,'rail')
const railWrap=state.rail?.parentElement
const terminalSash=state.railOpen&&state.terminalOpen&&sashBetween(railWrap,state.terminal,'y')
if(terminalSash)roles.set(terminalSash,'terminal')
for(const node of doc.querySelectorAll('[data-tree-split] [role="separator"]')){
const role=roles.get(node)||''
const box=node.getBoundingClientRect()
const grip=box.width||box.height?(box.height>=box.width?'x':'y'):''
if((node.getAttribute('data-claude-sash')||'')!==role)role?node.setAttribute('data-claude-sash',role):node.removeAttribute('data-claude-sash')
if(grip&&node.getAttribute('data-claude-grip')!==grip){node.setAttribute('data-claude-grip',grip);node.title='Drag to resize'}
}
}
offs.push(()=>doc.querySelectorAll('[data-claude-sash], [data-claude-grip], [data-claude-side-column], [data-claude-preview-column]').forEach(node=>{
node.removeAttribute('data-claude-sash');node.removeAttribute('data-claude-grip');node.removeAttribute('data-claude-side-column');node.removeAttribute('data-claude-preview-column')
if(node.title==='Drag to resize')node.removeAttribute('title')
}))
const onSashDown=event=>{
if(event.button!==0)return
const sash=event.target?.closest?.('[data-claude-sash]')
const role=sash?.getAttribute('data-claude-sash')
if(!role)return
const state=layout()
const target=role==='zone'?zoneSashes.get(sash):role==='sidebar'?sessionsColumn():role==='side'||role==='card'||role==='tree'?state.column:role==='preview'?state.preview:role==='rail'?state.rail:state.terminal?.parentElement
if(!target)return
event.preventDefault()
event.stopPropagation()
const box=target.getBoundingClientRect()
const overhead=wrap=>{
const card=wrap?.querySelector(':scope > [data-tree-group]:not([data-pane-host])')||wrap?.querySelector('[data-tree-group]:not([data-pane-host])')
return wrap&&card?Math.max(0,wrap.getBoundingClientRect().height-card.getBoundingClientRect().height):0
}
const above=[state.review,state.files].find(wrap=>shown(wrap)&&wrap.getBoundingClientRect().width>0)
const railOverhead=above&&state.rail?.parentElement
?Math.max(0,state.rail.parentElement.getBoundingClientRect().height-above.querySelector('[data-tree-group]:not([data-pane-host])').getBoundingClientRect().height)
:0
const terminalOverhead=overhead(state.terminal)
const railPaneMin=RAIL_PANE_MIN+8
const startX=event.clientX
const startWidth=role==='card'?cardWidth():role==='tree'?treeWidth():box.width
const room=roomFor(role==='card'?cardWidth():box.width,state)
const limit=role==='side'?Math.min(sideMax(),room):role==='preview'?Math.min(previewMax(),room):0
root.setAttribute('data-claude-side-resizing',role==='terminal'?'y':'x')
const toward=role==='sidebar'&&!sessionsLeft(target)?-1:1
const id=role==='zone'?zoneId(target):''
let sidebarFrame=0
const applySidebar=()=>{
sidebarFrame=0
applySizes()
schedule()
}
const move=moveEvent=>{
moveEvent.preventDefault()
if(role==='zone'){
const width=clamp(startWidth-(moveEvent.clientX-startX),Math.min(ZONE_MIN,startWidth),room)
sizes.zones={...sizes.zones,[id]:width}
sizeZone(target,width)
return
}
if(role==='sidebar'){
sizes.sidebar=clamp(startWidth+toward*(moveEvent.clientX-startX),SIDEBAR_MIN,Math.min(SIDEBAR_MAX,win.innerWidth-CONVERSATION_MIN))
if(!sidebarFrame)sidebarFrame=win.requestAnimationFrame(applySidebar)
return
}else if(role==='card'){
sizes.side=sizes.preview=clamp(startWidth-(moveEvent.clientX-startX),SIDE_MIN,Math.min(columnMax(null),room))
schedule()
}else if(role==='tree'){
const toward=root.hasAttribute('data-claude-tree-left')?-1:1
sizes.tree=clamp(startWidth-toward*(moveEvent.clientX-startX),TREE_MIN,cardWidth()-TREE_MIN)
}else if(role==='side'||role==='preview'){
sizes.side=sizes.preview=clamp(startWidth-(moveEvent.clientX-startX),SIDE_MIN,limit)
schedule()
}else if(role==='rail'){
const min=Math.min(50,(railPaneMin / box.width)*100)
sizes.rail=Math.round(Math.min(Math.max(((moveEvent.clientX-box.left)/ box.width)*100,min),100-min)*10)/ 10
}else{
sizes.terminal=clamp(box.bottom-moveEvent.clientY,TERMINAL_MIN+terminalOverhead,box.height-RAIL_MIN-railOverhead)
}
applySizes()
schedule()
}
const up=()=>{
doc.removeEventListener('pointermove',move,true)
doc.removeEventListener('pointerup',up,true)
doc.removeEventListener('pointercancel',up,true)
if(sidebarFrame){
win.cancelAnimationFrame(sidebarFrame)
applySidebar()
}
root.removeAttribute('data-claude-side-resizing')
saveSizes()
}
doc.addEventListener('pointermove',move,true)
doc.addEventListener('pointerup',up,true)
doc.addEventListener('pointercancel',up,true)
}
doc.addEventListener('pointerdown',onSashDown,true)
offs.push(()=>doc.removeEventListener('pointerdown',onSashDown,true))
let held=[]
const releaseHeld=()=>{
doc.removeEventListener('pointerup',releaseHeld,true)
doc.removeEventListener('pointercancel',releaseHeld,true)
const nodes=held
held=[]
win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>nodes.forEach(node=>node.removeAttribute('data-claude-drag-held'))))
}
const onHermesSashDown=event=>{
if(event.button!==0||held.length)return
const sash=event.target?.closest?.("[data-tree-split] [role='separator']")
if(!sash||sash.hasAttribute('data-claude-sash'))return
held=[...doc.querySelectorAll('[data-tree-split] > div')].filter(node=>!node.matches("[role='separator']")&&node.getBoundingClientRect().width===0&&node.querySelector('[data-tree-group]'))
held.forEach(node=>node.setAttribute('data-claude-drag-held',''))
doc.addEventListener('pointerup',releaseHeld,true)
doc.addEventListener('pointercancel',releaseHeld,true)
}
doc.addEventListener('pointerdown',onHermesSashDown,true)
offs.push(()=>{
doc.removeEventListener('pointerdown',onHermesSashDown,true)
doc.removeEventListener('pointerup',releaseHeld,true)
doc.removeEventListener('pointercancel',releaseHeld,true)
held.forEach(node=>node.removeAttribute('data-claude-drag-held'))
doc.querySelectorAll('[data-claude-drag-held]').forEach(node=>node.removeAttribute('data-claude-drag-held'))
})
const onResize=()=>{applySizes();schedule()}
win.addEventListener('resize',onResize)
offs.push(()=>win.removeEventListener('resize',onResize))
const place=()=>{
frame=0
if(disposed)return
shownThisPass=new Map()
win.queueMicrotask(()=>{shownThisPass=null})
markSashes()
const cluster=doc.querySelector("[data-titlebar-cluster='right']")
if(!cluster)return
if(!group)build(cluster.querySelector('button:not([data-claude-pane-tool])'))
if(group.parentElement!==cluster||cluster.firstElementChild!==group)cluster.prepend(group)
for(const strip of doc.querySelectorAll('[data-zone-tabstrip]')){
const id=strip.getAttribute('data-zone-tabstrip')||''
const plugin=id!=='grp-main'&&id!=='grp-sessions'&&[...strip.querySelectorAll("[role='tab'][data-tree-tab]")].some(tab=>isPluginPane(tab.getAttribute('data-tree-tab')||''))
if(strip.hasAttribute('data-claude-plugin-zone')!==plugin)strip.toggleAttribute('data-claude-plugin-zone',plugin)
}
placeJobs()
placePluginPanes()
if(root.hasAttribute('data-claude-review-off')){
const review=tools.find(tool=>tool.id==='review')
const flag=review?claimed(review):null
if(flag!==null&&reviewOffFlag!==null&&flag!==reviewOffFlag)root.removeAttribute('data-claude-review-off')
}
const noWorkspace=!hasWorkspace()
if(root.hasAttribute('data-claude-no-workspace')!==noWorkspace)root.toggleAttribute('data-claude-no-workspace',noWorkspace)
for(const tool of tools){
if(!tool.element)continue
const open=isOpen(tool)
setActive(tool.element,open)
const idle=(tool.id==='review'||tool.id==='files')&&!open&&noWorkspace
if(tool.element.hasAttribute('data-claude-unavailable')!==idle){
tool.element.toggleAttribute('data-claude-unavailable',idle)
if(idle)tool.element.setAttribute('data-claude-tip-note','Available once this session has a folder ('+(/Mac/i.test(win.navigator?.platform||'')?'⌘O':'Ctrl+O')+' opens one)')
else tool.element.removeAttribute('data-claude-tip-note')
}
}
const anyOpen=openPanes().length>0
if(picker&&anyOpen)closePicker()
if(!anyOpen&&root.hasAttribute('data-claude-empty-after-close')){
root.removeAttribute('data-claude-empty-after-close')
if(!picker)openPicker()
}
const emptyPanel=Boolean(picker)
const panelOpen=anyOpen||emptyPanel
if(panelToggle)setActive(panelToggle,panelOpen)
if(tabStrip){
const now=applyTabs()
const detached=root.hasAttribute('data-claude-file-joined')||root.hasAttribute('data-claude-file-over')
const framed=panelOpen&&!detached&&!root.hasAttribute('data-claude-expanded')
if(root.hasAttribute(FRAME)!==framed)root.toggleAttribute(FRAME,framed)
const skinShown=framed&&anyOpen&&Boolean(toolById(activeTab)?.skin)
if(skinPanes){
skinPanes.show(skinShown?activeTab:null)
const paneHost=skinPanes.element
if(skinShown){
if(!paneHost.isConnected)doc.body.append(paneHost)
const box=groupWrap('grp-main')?.getBoundingClientRect()
if(box){paneHost.style.top=box.top+'px';paneHost.style.height=box.height+'px'}
}else if(paneHost.isConnected)paneHost.remove()
}
const paneColumn=framed&&anyOpen&&!skinShown?(activeTab==='browser'?now.preview:now.column):null
for(const node of doc.querySelectorAll('['+PANE+']'))if(node!==paneColumn)node.removeAttribute(PANE)
if(paneColumn&&!paneColumn.hasAttribute(PANE))paneColumn.setAttribute(PANE,'')
const main=groupWrap('grp-main')
const room=framed&&(emptyPanel||skinShown)
for(const node of doc.querySelectorAll('[data-claude-picker-room]'))if(node!==main||!room)node.removeAttribute('data-claude-picker-room')
if(room&&main&&!main.hasAttribute('data-claude-picker-room'))main.setAttribute('data-claude-picker-room','')
const frameWidth=cachedCardWidth
setVar('--cs-panel-width',framed?frameWidth+'px':'')
let edge=null
if(framed)edge=win.innerWidth-frameWidth
else if(anyOpen){
const lefts=[now.column,now.preview].filter(node=>node&&shown(node)&&node.getBoundingClientRect().width>0).map(node=>node.getBoundingClientRect().left)
if(lefts.length)edge=Math.min(...lefts)
}
const floatShown=activeTab==='terminal'&&!floating
if(floatButton.style.display!==(floatShown?'':'none'))floatButton.style.display=floatShown?'':'none'
const expandedNow=root.hasAttribute('data-claude-expanded')
const expandShown=expandedNow||((activeTab==='browser'||activeTab==='terminal'||activeTab==='review')&&!(floating&&activeTab==='terminal'))
if(expandPane.style.display!==(expandShown?'':'none'))expandPane.style.display=expandShown?'':'none'
const mode=expandedNow?'restore':'expand '+activeTab
if(expandMode!==mode){
expandMode=mode
const label=skinText(expandedNow?'Show session':{terminal:'Expand terminal',review:'Expand Changes'}[activeTab]||'Expand browser')
const glyph=claudeGlyph(doc,CLAUDE_PANE_ICONS[expandedNow?'collapse':'expand'])
glyph.setAttribute('aria-hidden','true')
if(!expandedNow)glyph.dataset.claudePaneGlyph=''
const text=doc.createElement('span')
text.textContent=skinText('Show session')
expandPane.replaceChildren(...(expandedNow?[glyph,text]:[glyph]))
expandPane.toggleAttribute('data-claude-wide',expandedNow)
expandPane.setAttribute('aria-label',label)
expandPane.title=label
}
const display=edge===null||(floating&&!tabOrder.length&&!emptyPanel)?'none':''
if(tabStrip.style.display!==display)tabStrip.style.display=display
const header=display===''?liftableTabs(now):null
for(const node of doc.querySelectorAll('['+LIFTED+']'))if(node!==header)node.removeAttribute(LIFTED)
const row=header?.closest('[data-panel-header]')||null
const termActions=activeTab==='terminal'?row?.querySelector("[data-claude-terminal-header='actions']")||null:null
for(const node of doc.querySelectorAll('['+LIFTED_ACTIONS+']'))if(node!==termActions)node.removeAttribute(LIFTED_ACTIONS)
if(termActions){
setVar('--cs-lifted-actions-right',Math.round(win.innerWidth-floatButton.getBoundingClientRect().left+4)+'px')
if(!termActions.hasAttribute(LIFTED_ACTIONS))termActions.setAttribute(LIFTED_ACTIONS,'')
}
const bare=row&&(activeTab==='browser'||(activeTab==='terminal'&&!row.querySelector("[data-claude-terminal-header='tabs']")))?row:null
for(const node of doc.querySelectorAll('['+BARE+']'))if(node!==bare)node.removeAttribute(BARE)
if(bare&&!bare.hasAttribute(BARE))bare.setAttribute(BARE,'')
if(display===''){
const end=(termActions||(floatShown?floatButton:expandShown?expandPane:panelToggle)).getBoundingClientRect().left-8
const left=Math.round(edge+8)
const width=Math.max(0,Math.round(end-left))
if(tabStrip.style.left!==left+'px')tabStrip.style.left=left+'px'
const chips=header?tabOrder.filter(id=>id!==activeTab):tabOrder
if(header){
setVar('--cs-lifted-max',(chips.length===0?Math.max(0,width-32):Math.round(width / 2))+'px')
if(!header.hasAttribute(LIFTED))header.setAttribute(LIFTED,'')
}
const liftedWidth=header?Math.round(header.getBoundingClientRect().width):0
const collapsed=chips.length>(header?0:1)&&chips.length*100+liftedWidth+32>width
const signature=tabOrder.join(',')+'|'+activeTab+'|'+collapsed+'|'+Boolean(header)+'|'+paneName('browser')
if(signature!==tabsSignature){
tabsSignature=signature
const items=collapsed?[header?'slot':activeTab]:tabOrder.map(id=>header&&id===activeTab?'slot':id)
tabList.replaceChildren(...items.filter(Boolean).map(id=>id==='slot'?liftedSlot:tabChip(id)))
if(!tabList.querySelector("[data-claude-side-tab][tabindex='0']"))tabList.querySelector('[data-claude-side-tab]')?.setAttribute('tabindex','0')
tabsMore.style.display=collapsed?'':'none'
}
const stripWidth=header?'':width+'px'
const stripMaxWidth=width+'px'
if(tabStrip.style.width!==stripWidth)tabStrip.style.width=stripWidth
if(tabStrip.style.maxWidth!==stripMaxWidth)tabStrip.style.maxWidth=stripMaxWidth
if(header){
if(liftedSlot.style.width!==liftedWidth+'px')liftedSlot.style.width=liftedWidth+'px'
const icon=CLAUDE_PANE_ICONS[toolById(activeTab)?.icon]
if(icon&&liftedIcon!==icon){
liftedIcon=icon
setVar('--cs-lifted-icon','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="black" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>')+'")')
}
setVar('--cs-lifted-left',Math.round(liftedSlot.getBoundingClientRect().left)+'px')
}
}
if(floating){
const main=groupWrap('grp-main')
const x=floatAt?floatAt.x:main?main.getBoundingClientRect().left+16:248
const y=floatAt?floatAt.y:56
const width=Math.round(Math.min(Math.max(floatSize?floatSize.width:320,240),win.innerWidth))
const height=Math.round(Math.min(Math.max(floatSize?floatSize.height:240,160),win.innerHeight))
setVar('--cs-float-width',width+'px')
setVar('--cs-float-height',height+'px')
setVar('--cs-float-left',Math.round(Math.min(Math.max(x,0),win.innerWidth-width))+'px')
setVar('--cs-float-top',Math.round(Math.min(Math.max(y,0),win.innerHeight-height))+'px')
}
}
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
if(skinPanes)offs.push(skinPanes.subscribe(schedule))
const relabel=(element,text)=>{if(element){element.setAttribute('aria-label',text);element.title=text}}
offs.push(onSkinLanguageChange(win,()=>{
for(const tool of tools)relabel(tool.element,tool.label)
relabel(jobs,skinText('nav-cron'))
relabel(more,skinText('view-options'))
relabel(tabsMore,skinText('open-tabs'))
relabel(addPane,skinText('add-panel'))
relabel(floatButton,skinText('Float the terminal'))
relabel(group?.querySelector("[data-claude-pane-tool='details']"),skinText('Session details'))
tabList?.setAttribute('aria-label',skinText('side-panel'))
expandMode=''
schedule()
}))
const onPointer=event=>{if(menu&&!menu.contains(event.target)&&!more?.contains(event.target))closeMenu()}
const onKey=event=>{
if(!menu)return
if(event.key==='Escape'){closeMenu();more?.focus();return}
moveMenuFocus(menu,event)
}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [data-tree-group='grp-sessions'] *, [contenteditable='true'], textarea",schedule,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','hidden','data-pane-hidden']})
doc.addEventListener('pointerdown',onPointer,true)
doc.addEventListener('keydown',onKey,true)
place()
return()=>{
disposed=true
unfoldingSide=false
observer.disconnect()
if(frame)win.cancelAnimationFrame(frame)
for(const off of offs)try{off()}catch{}
doc.removeEventListener('pointerdown',onPointer,true)
doc.removeEventListener('keydown',onKey,true)
closeMenu()
group?.remove()
group=more=panelToggle=addPane=null
}
}
const CLAUDE_APPROVAL_TRIGGER="[data-slot='statusbar'] button[aria-haspopup='menu']:has(> svg[class*='tabler-icon-bolt'])"
const CLAUDE_COMPOSER_BOX="[data-slot='composer-root'] [data-slot='composer-fade'] > div:last-child > div:has([data-slot='composer-rich-input'])"
const CLAUDE_DICTATION_ANCHOR="[data-slot='composer-root'] [data-slot='fan-menu-anchor']:has(button:is([aria-label='Voice dictation'], [aria-label='Stop dictation'], [aria-label='Transcribing dictation']))"
function installClaudeApprovalDock({document:doc=globalThis.document,window:win=globalThis.window}={}){
const LEADING_BUTTONS_END=104
const BUTTON_ROW_CENTRE_FROM_BOTTOM=22
let frame=0,disposed=false,docked=null
const release=()=>{
if(!docked)return
delete docked.dataset.claudeDocked
delete docked.dataset.claudeDockedRtl
docked.style.removeProperty('--cs-dock-left')
docked.style.removeProperty('--cs-dock-right')
docked.style.removeProperty('--cs-dock-top')
docked=null
}
const place=()=>{
frame=0
if(disposed)return
const trigger=doc.querySelector(CLAUDE_APPROVAL_TRIGGER)
const box=doc.querySelector(CLAUDE_COMPOSER_BOX)?.getBoundingClientRect()
const active=doc.documentElement.dataset.claudeChatLook==='true'&&trigger&&box&&box.width>0
if(docked&&docked!==trigger)release()
if(!active)return release()
docked=trigger
if(!('claudeDocked' in trigger.dataset))trigger.dataset.claudeDocked=''
const rtl=doc.documentElement.dir==='rtl'
if(rtl){
if(!('claudeDockedRtl' in trigger.dataset))trigger.dataset.claudeDockedRtl=''
const right=Math.round(win.innerWidth-box.right+LEADING_BUTTONS_END)+'px'
if(trigger.style.getPropertyValue('--cs-dock-right')!==right)trigger.style.setProperty('--cs-dock-right',right)
if(trigger.style.getPropertyValue('--cs-dock-left'))trigger.style.removeProperty('--cs-dock-left')
}else{
if('claudeDockedRtl' in trigger.dataset)delete trigger.dataset.claudeDockedRtl
const left=Math.round(box.left+LEADING_BUTTONS_END)+'px'
if(trigger.style.getPropertyValue('--cs-dock-left')!==left)trigger.style.setProperty('--cs-dock-left',left)
if(trigger.style.getPropertyValue('--cs-dock-right'))trigger.style.removeProperty('--cs-dock-right')
}
const top=Math.round(box.bottom-BUTTON_ROW_CENTRE_FROM_BOTTOM)+'px'
if(trigger.style.getPropertyValue('--cs-dock-top')!==top)trigger.style.setProperty('--cs-dock-top',top)
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
let anchors=[],lastLook=null,checkFrame=0
const anchorsNow=()=>[doc.querySelector(CLAUDE_APPROVAL_TRIGGER),doc.querySelector(CLAUDE_COMPOSER_BOX),doc.querySelector("[data-tree-group='grp-main']:not([data-pane-host])")]
const resize=typeof win.ResizeObserver==='function'?new win.ResizeObserver(()=>{if(!disposed)place()}):null
const check=()=>{
checkFrame=0
if(disposed)return
const now=anchorsNow(),look=doc.documentElement.dataset.claudeChatLook==='true'
if(look===lastLook&&now.length===anchors.length&&now.every((node,i)=>node===anchors[i]))return
anchors=now
lastLook=look
resize?.disconnect()
for(const node of now)if(node)resize?.observe(node)
schedule()
}
const queueCheck=()=>{if(!checkFrame&&!disposed)checkFrame=win.requestAnimationFrame(check)}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",queueCheck)
const themeObserver=new win.MutationObserver(queueCheck)
themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['data-hermes-theme','data-claude-chat-look']})
const landingObserver=new win.MutationObserver(()=>schedule())
landingObserver.observe(doc.body,{subtree:true,attributes:true,attributeFilter:['data-claude-ascii-host']})
const onResize=()=>schedule()
win.addEventListener('resize',onResize)
const timer=win.setInterval(queueCheck,2000)
check()
return()=>{
disposed=true
observer.disconnect()
themeObserver.disconnect()
landingObserver.disconnect()
resize?.disconnect()
win.removeEventListener('resize',onResize)
win.clearInterval(timer)
if(frame)win.cancelAnimationFrame(frame)
if(checkFrame)win.cancelAnimationFrame(checkFrame)
release()
}
}
const CLAUDE_BACKEND_TRIGGER="[data-slot='statusbar'] button[aria-haspopup='menu']:is(:has(> svg[class*='tabler-icon-activity']), :has(> svg[class*='tabler-icon-alert-circle']), :has(> :first-child[aria-label^='restarting']), :has(> :first-child[role='status'] > .glyph-spinner))"
const CLAUDE_VERSION_ITEMS="[data-slot='statusbar'] button:is(:has(> svg[class*='tabler-icon-hash']), :has(> svg[class*='animate-spin']))"
function installClaudeBackendDock({host:api=typeof host==='undefined'?null:host,document:doc=globalThis.document,window:win=globalThis.window,skin=null}={}){
let frame=0,disposed=false,docked=null,pendingKey=''
const updateButtons=new Map()
const backendTrigger=()=>[...doc.querySelectorAll(CLAUDE_BACKEND_TRIGGER)].find(node=>!/^(?:GPU|RAM)\b/.test(node.textContent.trim()))||null
const targetWords=target=>hermesTexts(target+' v\u0000','shell.statusbar.'+target+'Label','\u0000').map(label=>label.split('\u0000')[0].replace(/\s*v$/,'').toLowerCase()).filter(Boolean)
const namesTarget=(node,target)=>targetWords(target).some(word=>node.textContent.trim().toLowerCase().startsWith(word))
const pendingUpdates=()=>[...doc.querySelectorAll(CLAUDE_VERSION_ITEMS)].filter(node=>
(namesTarget(node,'client')||namesTarget(node,'backend')||/^(?:v\d|[0-9a-f]{7,40}\b)/i.test(node.textContent.trim()))&&(node.classList.contains('text-primary')||node.querySelector("[class*='animate-spin']")))
const targetOf=node=>namesTarget(node,'backend')?'backend':'client'
const triggerLabel=trigger=>[...trigger.childNodes].map(node=>node.textContent).join(' ').replace(/\s+/g,' ').trim()
const updatesKey=pending=>pending.map(node=>node.textContent.trim()).join(' · ')+(skin?.hasAttribute('data-claude-update-visible')?' · skin':'')
const updateIcon=target=>{
if(updateButtons.has(target))return updateButtons.get(target)
const button=doc.createElement('button')
button.type='button'
button.dataset.claudeUpdateDock=target
button.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10m-4-4 4 4-4 4"/></svg><span></span>'
button.addEventListener('click',event=>{
event.preventDefault()
pendingUpdates().find(node=>targetOf(node)===target)?.click()
})
doc.body.append(button)
updateButtons.set(target,button)
return button
}
const hideUpdates=(keep=[])=>{for(const[target,button]of updateButtons)if(!keep.includes(target)&&!button.hidden)button.hidden=true}
const release=()=>{
if(!docked)return
delete docked.dataset.claudeBackendDock
docked.removeAttribute('title')
docked.removeAttribute('aria-label')
docked.style.removeProperty('--cs-dock-left')
docked.style.removeProperty('--cs-dock-top')
docked=null
}
const place=()=>{
if(frame)win.cancelAnimationFrame(frame)
frame=0
if(disposed)return
const trigger=backendTrigger()
const rowNode=doc.querySelector('[data-claude-account-row]')
const row=rowNode?.getBoundingClientRect()
const active=doc.documentElement.dataset.claudeChatLook==='true'&&row&&row.width>0
if(docked&&docked!==trigger)release()
if(!active){hideUpdates();if(skin&&!skin.hidden)skin.hidden=true;doc.documentElement.removeAttribute('data-claude-update-shown');return release()}
const list=doc.querySelector("[data-tree-group='grp-sessions']:not([data-pane-host])")?.getBoundingClientRect()
const edge=list&&list.width>0?list.right-12:row.right+34
if(trigger){
docked=trigger
if(!('claudeBackendDock' in trigger.dataset))trigger.dataset.claudeBackendDock=''
const label=triggerLabel(trigger)
if(label&&trigger.title!==label)trigger.title=label
if(label&&trigger.getAttribute('aria-label')!==label)trigger.setAttribute('aria-label',label)
const left=Math.round(Math.max(row.right+6,edge-(trigger.getBoundingClientRect().width||28)))+'px',top=Math.round(row.top+row.height / 2)+'px'
if(trigger.style.getPropertyValue('--cs-dock-left')!==left)trigger.style.setProperty('--cs-dock-left',left)
if(trigger.style.getPropertyValue('--cs-dock-top')!==top)trigger.style.setProperty('--cs-dock-top',top)
}else release()
const pending=pendingUpdates()
pendingKey=updatesKey(pending)
const rows=['client','backend'].map(target=>[target,pending.find(node=>targetOf(node)===target)]).filter(([,node])=>node)
const skinShown=Boolean(skin?.isConnected&&skin.hasAttribute('data-claude-update-visible'))
const shown=rows.length+(skinShown?1:0),count=String(shown)
if((doc.documentElement.getAttribute('data-claude-update-shown')||'0')!==count)shown?doc.documentElement.setAttribute('data-claude-update-shown',count):doc.documentElement.removeAttribute('data-claude-update-shown')
const remote=[...doc.querySelectorAll(CLAUDE_VERSION_ITEMS)].some(node=>namesTarget(node,'client')||namesTarget(node,'backend'))
hideUpdates(rows.map(([target])=>target))
rows.forEach(([target,node],index)=>{
const button=updateIcon(target)
const tip=skinText('Update available: {0}',node.textContent.trim())
if(button.title!==tip){button.title=tip;button.setAttribute('aria-label',tip)}
const busy=Boolean(node.querySelector("[class*='animate-spin']"))
if(button.hasAttribute('data-busy')!==busy)button.toggleAttribute('data-busy',busy)
const text=skinText(!remote?(busy?'Updating Hermes…':'Update available')
:target==='backend'?(busy?'Updating backend…':'Backend update available')
:(busy?'Updating app…':'App update available'))
if(button.lastChild.textContent!==text)button.lastChild.textContent=text
const updateLeft=Math.round(row.left)+'px',updateTop=Math.round(row.top-26-index*32)+'px'
const updateWidth=Math.round(Math.max(row.width,edge-row.left))+'px'
if(button.style.left!==updateLeft)button.style.left=updateLeft
if(button.style.top!==updateTop)button.style.top=updateTop
if(button.style.width!==updateWidth)button.style.width=updateWidth
if(button.hidden)button.hidden=false
})
if(skinShown){
const skinLeft=Math.round(row.left)+'px',skinTop=Math.round(row.top-26-rows.length*32)+'px'
const skinWidth=Math.round(Math.max(row.width,edge-row.left))+'px'
if(skin.style.left!==skinLeft)skin.style.left=skinLeft
if(skin.style.top!==skinTop)skin.style.top=skinTop
if(skin.style.width!==skinWidth)skin.style.width=skinWidth
if(skin.hidden)skin.hidden=false
}else if(skin&&!skin.hidden)skin.hidden=true
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
let menuFrame=0
const menuWatch=new win.MutationObserver(()=>{if(!menuFrame&&!disposed)menuFrame=win.requestAnimationFrame(stateLine)})
const stateLine=()=>{
menuFrame=0
menuWatch.disconnect()
if(disposed||!docked?.id)return
const menu=doc.querySelector("[role='menu'][aria-labelledby='"+docked.id+"']")
if(!menu)return
const watch=()=>{
menuWatch.observe(menu,{childList:true,subtree:true,characterData:true})
menuWatch.observe(docked,{attributes:true,childList:true,subtree:true,characterData:true})
}
const fullLabel=triggerLabel(docked)
const backendWord=hermesTexts('Backend','shell.statusbar.backend').find(word=>fullLabel.toLowerCase().startsWith(word.toLowerCase()))||''
const label=fullLabel.slice(backendWord.length).trim()
const ready=hermesTexts('ready','shell.statusbar.gatewayReady').some(word=>word.toLowerCase()===label.toLowerCase())
const inferenceWords=[...hermesTexts('Inference ready','shell.gatewayMenu.inferenceReady'),...hermesTexts('Inference not ready','shell.gatewayMenu.inferenceNotReady')]
const column=[...menu.querySelectorAll('span')].find(node=>inferenceWords.includes(node.textContent.trim()))?.parentElement
let line=menu.querySelector('[data-claude-backend-state]')
platforms(menu)
if(!label||ready||!column){line?.remove();watch();return}
const text=label.charAt(0).toUpperCase()+label.slice(1)
if(!line){
line=doc.createElement('span')
line.setAttribute('data-claude-backend-state','')
line.append(doc.createElement('span'),doc.createTextNode(''))
line.firstChild.setAttribute('aria-hidden','true')
}
if(line.parentElement!==column)column.append(line)
if(line.lastChild.textContent!==text)line.lastChild.textContent=text
const colour=win.getComputedStyle(docked).color
if(line.style.color!==colour)line.style.color=colour
watch()
}
const asked=new WeakSet()
const PLATFORM_TONE={connected:'bg-primary',fatal:'bg-destructive',startup_failed:'bg-destructive',error:'bg-destructive',disabled:'bg-muted-foreground',not_configured:'bg-muted-foreground'}
const pretty=text=>{const t=String(text||'').replace(/_/g,' ').trim();return t?t.charAt(0).toUpperCase()+t.slice(1):''}
const isHermesSection=node=>!node.hasAttribute('data-claude-platforms')&&hermesTexts('Messaging platforms','shell.gatewayMenu.messagingPlatforms').includes(node.firstElementChild?.textContent.trim())
const platforms=menu=>{
const ours=menu.querySelector('[data-claude-platforms]')
if([...menu.querySelectorAll('div')].some(isHermesSection)){ours?.remove();return}
if(ours||asked.has(menu)||typeof api?.status!=='function')return
asked.add(menu)
Promise.resolve(api.status()).then(status=>{
if(disposed||!menu.isConnected||[...menu.querySelectorAll('div')].some(isHermesSection)||menu.querySelector('[data-claude-platforms]'))return
const entries=Object.entries(status?.gateway_platforms||{}).sort(([a],[b])=>a.localeCompare(b))
const rows=entries.length
?entries.map(([key,platform])=>[key.split(':').pop(),pretty(platform?.state)||skinText('Unknown'),PLATFORM_TONE[platform?.state]||'bg-amber-500',platform?.error_message||''])
:[[skinText('Messaging gateway'),pretty(status?.gateway_state)||skinText(status?.gateway_running===false?'Stopped':'Unknown'),status?.gateway_running?'bg-primary':'bg-amber-500',status?.gateway_exit_reason||'']]
const section=doc.createElement('div')
section.setAttribute('data-claude-platforms','')
section.className='border-t border-border/50 px-3 py-2'
const head=doc.createElement('div')
head.className='text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80'
head.textContent=skinText('Messaging platforms')
const list=doc.createElement('ul')
list.className='mt-1.5 space-y-1'
for(const[name,state,tone,reason]of rows){
const item=doc.createElement('li')
item.className='flex items-center justify-between gap-2 text-xs'
const label=doc.createElement('span')
label.className='truncate capitalize'
label.textContent=name
const value=doc.createElement('span')
value.className='flex items-center gap-1.5 text-[0.66rem] text-muted-foreground'
const dot=doc.createElement('span')
dot.setAttribute('aria-hidden','true')
dot.className='inline-block size-1.5 rounded-full '+tone
value.append(dot,doc.createTextNode(state))
item.append(label,value)
list.append(item)
if(reason){
const why=doc.createElement('li')
why.className='text-[0.66rem] text-muted-foreground'
why.textContent=reason
list.append(why)
}
}
section.append(head,list)
;(menu.firstElementChild||menu).append(section)
}).catch(()=>{})
}
const onTrigger=event=>{if(docked&&event.target?.closest?.('[data-claude-backend-dock]')&&!menuFrame)menuFrame=win.requestAnimationFrame(stateLine)}
let anchors=[],lastLook=null,checkFrame=0
const anchorsNow=()=>[backendTrigger(),doc.querySelector('[data-claude-account-row]'),doc.querySelector("[data-tree-group='grp-sessions']:not([data-pane-host])")]
const resize=typeof win.ResizeObserver==='function'?new win.ResizeObserver(()=>{if(!disposed)place()}):null
const check=()=>{
checkFrame=0
if(disposed)return
watchBar()
const now=anchorsNow(),look=doc.documentElement.dataset.claudeChatLook==='true'
const key=updatesKey(pendingUpdates())
const relabelled=docked&&docked===now[0]&&triggerLabel(docked)!==docked.title
if(!relabelled&&key===pendingKey&&look===lastLook&&now.length===anchors.length&&now.every((node,i)=>node===anchors[i]))return
anchors=now
lastLook=look
resize?.disconnect()
for(const node of now)if(node)resize?.observe(node)
schedule()
}
const queueCheck=()=>{if(!checkFrame&&!disposed)checkFrame=win.requestAnimationFrame(check)}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",queueCheck)
const themeObserver=new win.MutationObserver(queueCheck)
themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['data-claude-chat-look']})
if(skin)themeObserver.observe(skin,{attributes:true,attributeFilter:['data-claude-update-visible']})
const versionObserver=new win.MutationObserver(queueCheck)
let watchedBar=null
const watchBar=()=>{
const bar=doc.querySelector("[data-slot='statusbar']")
if(bar===watchedBar)return
versionObserver.disconnect()
watchedBar=bar
if(bar)versionObserver.observe(bar,{attributes:true,attributeFilter:['class'],characterData:true,subtree:true})
}
const onResize=()=>schedule()
win.addEventListener('resize',onResize)
const onSlide=event=>{if(event.target?.hasAttribute?.('data-claude-sidebar-shell'))schedule()}
doc.addEventListener('animationend',onSlide,true)
for(const type of['pointerdown','keydown'])doc.addEventListener(type,onTrigger,true)
const timer=win.setInterval(queueCheck,2000)
const stopLanguage=onSkinLanguageChange(win,schedule)
check()
return()=>{
disposed=true
stopLanguage()
observer.disconnect()
themeObserver.disconnect()
versionObserver.disconnect()
for(const type of['pointerdown','keydown'])doc.removeEventListener(type,onTrigger,true)
if(menuFrame)win.cancelAnimationFrame(menuFrame)
menuWatch.disconnect()
doc.querySelectorAll('[data-claude-backend-state], [data-claude-platforms]').forEach(node=>node.remove())
resize?.disconnect()
win.removeEventListener('resize',onResize)
doc.removeEventListener('animationend',onSlide,true)
win.clearInterval(timer)
if(frame)win.cancelAnimationFrame(frame)
if(checkFrame)win.cancelAnimationFrame(checkFrame)
release()
for(const button of updateButtons.values())button.remove()
updateButtons.clear()
if(skin)skin.hidden=true
doc.documentElement.removeAttribute('data-claude-update-shown')
}
}
const CLAUDE_ASCII_GLYPHS='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const CLAUDE_ASCII_CELL={w:8,h:16,font:11}
const CLAUDE_ASCII_FRAME_MS=50
const CLAUDE_ASCII_FRAME_WAKE_MARGIN_MS=20
const claudeLandingRays=(count,inner,outer,start=0)=>Array.from({length:count},(_,i)=>{
const a=start+i*Math.PI*2 / count
return `M${(50+Math.sin(a)*inner).toFixed(1)} ${(50-Math.cos(a)*inner).toFixed(1)}L${(50+Math.sin(a)*outer).toFixed(1)} ${(50-Math.cos(a)*outer).toFixed(1)}`
}).join('')
const CLAUDE_LANDING_ICONS={
spark:{d:Array.from({length:12},(_,i)=>claudeLandingRays(1,0,i%2?30:42,i*Math.PI / 6)).join(''),stroke:9}
}
const LANDING_PET_TIMEOUT_MS=15000
function landingAvatarSource(){
let current=null,asked=0,disposed=false
const listeners=new Set()
const ask=(method,params)=>typeof host?.request!=='function'?Promise.resolve(null)
:Promise.race([host.request(method,params),new Promise(done=>setTimeout(()=>done(null),LANDING_PET_TIMEOUT_MS))]).catch(()=>null)
const refresh=async()=>{
const turn=++asked
const meta=await ask('pet.info.meta',{profile:activeProfile()})
let next=null
if(meta?.enabled&&meta.slug){
const key=`pet:${meta.slug}`
if(current?.key===key)next=current
else{
const thumb=await ask('pet.thumb',{slug:meta.slug,url:''})
if(thumb?.ok&&thumb.dataUri)next={key,src:thumb.dataUri}
}
}
if(disposed||turn!==asked||next===current)return
current=next
listeners.forEach(listener=>{try{listener()}catch{}})
}
const onFocus=()=>{refresh()}
const offs=[
host?.onEvent?.('pet.changed',onFocus),
host?.state?.profile?.subscribe?.(onFocus),
host?.state?.gateway?.subscribe?.(value=>{if(String(value||'')==='open')refresh()})
].filter(off=>typeof off==='function')
window.addEventListener('focus',onFocus)
refresh()
return{
get:()=>current,
subscribe:listener=>{listeners.add(listener);return()=>listeners.delete(listener)},
dispose:()=>{disposed=true;offs.forEach(off=>off());window.removeEventListener('focus',onFocus);listeners.clear()}
}
}
function claudeAsciiHash(i,j,k){
let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,2147483647))|0
h=Math.imul(h ^(h>>>13),1274126177)
return((h ^(h>>>16))>>>0)/ 4294967295
}
function claudeAsciiNoise(x,y,z){
const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z)
const fx=x-xi,fy=y-yi,fz=z-zi
const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz)
const h=claudeAsciiHash
const a0=h(xi,yi,zi),b0=h(xi+1,yi,zi),c0=h(xi,yi+1,zi),d0=h(xi+1,yi+1,zi)
const a1=h(xi,yi,zi+1),b1=h(xi+1,yi,zi+1),c1=h(xi,yi+1,zi+1),d1=h(xi+1,yi+1,zi+1)
const p0=(a0+(b0-a0)*u)+((c0+(d0-c0)*u)-(a0+(b0-a0)*u))*v
const p1=(a1+(b1-a1)*u)+((c1+(d1-c1)*u)-(a1+(b1-a1)*u))*v
return p0+(p1-p0)*w
}
function claudeAsciiWave(x,y,t){
const n=claudeAsciiNoise
const heading=t*0.05
const ax=x*0.0028+Math.cos(heading)*t*0.06,ay=y*0.0028+Math.sin(heading)*t*0.06
const qx=n(ax,ay,t*0.08)-0.5,qy=n(ax+31.7,ay-12.3,t*0.08)-0.5
const bx=x*0.0055+qx*3.2,by=y*0.0055+qy*3.2
const rx=n(bx+7.1,by+2.9,t*0.12)-0.5,ry=n(bx-4.4,by+9.6,t*0.12)-0.5
const px=x*0.0095+rx*2.4+t*0.035,py=y*0.0095+ry*2.4-t*0.02
return 0.6*n(px,py,t*0.22)+0.4*n(px*2.3+5.2,py*2.3-7.4,t*0.38)
}
function claudeAsciiWater(ctx){
let cols=0,rows=0,glyphs=null,prior=null,field=null
let water=null,waterPrev=null,active_=false,nextDrop=0,stepped=0
const pick=()=>CLAUDE_ASCII_GLYPHS.charCodeAt(Math.floor(Math.random()*CLAUDE_ASCII_GLYPHS.length))
const glyphTexts=Array.from({length:128},(_,code)=>String.fromCharCode(code))
const resize=(width,height,ratio)=>{
const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height))
if(ctx.canvas.width!==Math.round(w*ratio)||ctx.canvas.height!==Math.round(h*ratio)){
ctx.canvas.width=Math.round(w*ratio)
ctx.canvas.height=Math.round(h*ratio)
ctx.setTransform(ratio,0,0,ratio,0,0)
}
const nextCols=Math.ceil(w / CLAUDE_ASCII_CELL.w),nextRows=Math.ceil(h / CLAUDE_ASCII_CELL.h)
if(nextCols!==cols||nextRows!==rows){
cols=nextCols;rows=nextRows
glyphs=new Uint8Array(cols*rows)
for(let i=0;i<glyphs.length;i++)glyphs[i]=pick()
prior=new Float32Array(cols*rows)
water=new Float32Array(cols*rows)
waterPrev=new Float32Array(cols*rows)
}
}
const drop=(px,py,strength)=>{
if(!water)return
const c0=Math.round(px / CLAUDE_ASCII_CELL.w),r0=Math.round(py / CLAUDE_ASCII_CELL.h)
for(let r=r0-2;r<=r0+2;r++)for(let c=c0-4;c<=c0+4;c++){
if(r<1||c<1||r>=rows-1||c>=cols-1)continue
const d=Math.hypot((c-c0)*CLAUDE_ASCII_CELL.w,(r-r0)*CLAUDE_ASCII_CELL.h)/ 32
if(d<1)water[r*cols+c]-=strength*(1-d*d)
}
active_=true
}
const stepWater=()=>{
const cx=0.3,cy=0.3*(CLAUDE_ASCII_CELL.w / CLAUDE_ASCII_CELL.h)**2,damp=0.965
let energy=0
for(let r=1;r<rows-1;r++){
for(let c=1;c<cols-1;c++){
const i=r*cols+c,hNow=water[i]
const next=(2*hNow-waterPrev[i]+cx*(water[i-1]+water[i+1]-2*hNow)+cy*(water[i-cols]+water[i+cols]-2*hNow))*damp
waterPrev[i]=next
energy+=next<0?-next:next
}
}
const swap=water;water=waterPrev;waterPrev=swap
if(energy<0.02*cols)active_=false
}
const drawWater=(now,t,dark,still)=>{
const ink=dark?'200,198,190':'40,40,38'
const blue=dark?'102,167,231':'31,95,173'
const w=cols*CLAUDE_ASCII_CELL.w,h=rows*CLAUDE_ASCII_CELL.h
if(!still){
if(now>nextDrop){
if(nextDrop)drop(Math.random()*w,Math.random()*h,0.7)
nextDrop=now+4000+Math.random()*5000
}
if(active_){
const steps=stepped?Math.min(3,Math.round((now-stepped)/ 33.3)):1
for(let k=0;k<steps&&active_;k++)stepWater()
stepped+=steps*33.3
if(!stepped||now-stepped>100)stepped=now
}else stepped=0
}
const gc=Math.ceil(cols / 2)+1,gr=Math.ceil(rows / 2)+1
if(!field||field.length!==gc*gr*3)field=new Float32Array(gc*gr*3)
const ft=still?0:t*0.15
for(let r=0;r<gr;r++)for(let c=0;c<gc;c++){
const fx=c*2*CLAUDE_ASCII_CELL.w,fy=r*2*CLAUDE_ASCII_CELL.h,k=(r*gc+c)*3
field[k]=claudeAsciiWave(fx,fy,ft)
field[k+1]=still?0:(claudeAsciiNoise(fx*0.01,fy*0.01,t*0.1)-0.5)*1.8
field[k+2]=still?0:(claudeAsciiNoise(fx*0.01+50,fy*0.01,t*0.1)-0.5)*1.8
}
const sample=(col,row,o)=>{
const c=col / 2,r=row / 2,c0=Math.floor(c),r0=Math.floor(r),u=c-c0,v=r-r0
const k00=(r0*gc+c0)*3+o,k10=k00+3,k01=k00+gc*3,k11=k01+3
return(field[k00]*(1-u)+field[k10]*u)*(1-v)+(field[k01]*(1-u)+field[k11]*u)*v
}
let tint
for(let row=0;row<rows;row++){
const y=row*CLAUDE_ASCII_CELL.h
for(let col=0;col<cols;col++){
const x=col*CLAUDE_ASCII_CELL.w,i=row*cols+col
const wave=sample(col,row,0)
let alpha=(0.025+0.2*Math.max(0,(wave-0.5)/ 0.5)**1.5)*(0.65+0.35*((i*2654435761>>>0)%1000)/ 1000)
let ring=0,dx=0,dy=0
if(row>0&&col>0&&row<rows-1&&col<cols-1){
const height=water[i]
const gx=water[i+1]-water[i-1],gy=water[i+cols]-water[i-cols]
ring=Math.max(0,Math.min(1,Math.abs(height)*0.8+(Math.abs(gx)+Math.abs(gy))*0.3)-0.06)
dx=gx*2.2;dy=gy*2.2
}
const flow=Math.abs(wave-prior[i])
prior[i]=wave
if(!still&&Math.random()<0.0006+flow*2+ring*0.06)glyphs[i]=pick()
if(alpha<0.035&&ring<0.02)continue
dx+=sample(col,row,1)
dy+=sample(col,row,2)
const lit=ring>0.22
if(lit!==tint){ctx.fillStyle='rgb('+(lit?blue:ink)+')';tint=lit}
ctx.globalAlpha=lit?Math.min(0.9,alpha+0.85*ring):Math.min(0.6,alpha+0.6*ring)
ctx.fillText(glyphTexts[glyphs[i]],x+dx,y+dy)
}
}
ctx.globalAlpha=1
}
const paint=(now,dark,still)=>{
ctx.clearRect(0,0,cols*CLAUDE_ASCII_CELL.w,rows*CLAUDE_ASCII_CELL.h)
ctx.font=CLAUDE_ASCII_CELL.font+'px ui-monospace, SFMono-Regular, Consolas, monospace'
ctx.textBaseline='top'
drawWater(now,now / 1000,dark,still)
}
return{resize,drop,paint}
}
function claudeAsciiWaterWorkerMain(scope){
let painter=null,size=null,dark=true,still=false,timer=0
const step=()=>{
timer=0
if(!painter||!size)return
const now=scope.performance.now()
painter.resize(size[0],size[1],size[2])
painter.paint(now,dark,still)
if(!still)timer=scope.setTimeout(step,Math.max(0,CLAUDE_ASCII_FRAME_MS-(scope.performance.now()-now)))
}
scope.onmessage=({data})=>{
if(data.canvas)painter=claudeAsciiWater(data.canvas.getContext('2d'))
if(data.size)size=data.size
if('dark' in data)dark=data.dark
if('still' in data)still=data.still
if(data.drop)painter?.drop(...data.drop)
if(!timer||still){scope.clearTimeout(timer);timer=scope.setTimeout(step,0)}
}
}
function claudeAsciiWaterWorkerSource(){
return[claudeAsciiHash,claudeAsciiNoise,claudeAsciiWave,claudeAsciiWater,claudeAsciiWaterWorkerMain].map(String).join('\n')+
'\nconst CLAUDE_ASCII_GLYPHS = '+JSON.stringify(CLAUDE_ASCII_GLYPHS)+
'\nconst CLAUDE_ASCII_CELL = '+JSON.stringify(CLAUDE_ASCII_CELL)+
'\nconst CLAUDE_ASCII_FRAME_MS = '+CLAUDE_ASCII_FRAME_MS+
'\nclaudeAsciiWaterWorkerMain(self)\n'
}
function installClaudeAsciiBackdrop({document:doc=globalThis.document,window:win=globalThis.window,avatar:given,worker:useWorker=true}={}){
if(!doc?.body||!win)return()=>{}
let canvas=null,painter=null,worker=null,workerUrl=null,host=null,frame=0,last=0,disposed=false
let nextFrameTimer=0
const reduced=win.matchMedia?.('(prefers-reduced-motion: reduce)')
const sizer=win.ResizeObserver?new win.ResizeObserver(()=>{if(canvas&&!disposed)queueDraw()}):null
const zone=()=>doc.querySelector("[data-tree-group='grp-main']:has([data-slot='thread'])")
const isEmpty=group=>group&&!group.querySelector("[data-slot*='message'], [data-slot='thread'] > [role='status']")
const on=()=>doc.documentElement.dataset.claudeChatLook==='true'
const drawing=()=>doc.documentElement.dataset.claudeAsciiGlyphs==='on'&&doc.visibilityState!=='hidden'
let landing=null
const avatar=given!==undefined?given:typeof landingAvatarSource==='function'?landingAvatarSource():null
const greet=typeof claudeLandingGreeting==='function'?claudeLandingGreeting:()=>'What’s up next?'
const makeLanding=()=>{
const header=doc.createElement('header')
header.dataset.claudeLanding=''
const title=doc.createElement('h1')
title.textContent=greet()
header.append(title)
return header
}
const sparkMark=stamp=>{
const ns='http://www.w3.org/2000/svg',icon=CLAUDE_LANDING_ICONS.spark
const svg=doc.createElementNS(ns,'svg')
svg.setAttribute('viewBox','0 0 100 100')
svg.setAttribute('aria-hidden','true')
svg.setAttribute('data-claude-landing-spark','')
svg.dataset.claudeLandingIcon=stamp
svg.style.strokeWidth=String(icon.stroke)
const path=doc.createElementNS(ns,'path')
path.setAttribute('d',icon.d)
svg.append(path)
return svg
}
const brandMark=dark=>{try{return new URL(dark?'nous-girl-dark.png':'nous-girl.png',doc.baseURI).href}catch{return ''}}
const markLanding=()=>{
const pet=avatar?.get?.()||null,dark=doc.documentElement.dataset.hermesMode!=='light'
const stamp=pet?pet.key:`hermes:${dark?'dark':'light'}`
const current=landing.querySelector('[data-claude-landing-spark]')
if(current?.dataset.claudeLandingIcon===stamp)return
const src=pet?pet.src:brandMark(dark)
let mark=null
if(!src)mark=sparkMark(stamp)
else{
mark=doc.createElement('img')
mark.alt=''
mark.draggable=false
mark.setAttribute('aria-hidden','true')
mark.setAttribute('data-claude-landing-spark','')
mark.dataset.claudeLandingIcon=stamp
if(pet)mark.setAttribute('data-claude-landing-pet','')
const picture=mark
picture.addEventListener('error',()=>{if(picture.isConnected)picture.replaceWith(sparkMark(stamp))},{once:true})
picture.src=src
}
if(current)current.replaceWith(mark)
else landing.prepend(mark)
}
const dark=()=>doc.documentElement.dataset.hermesMode!=='light'
const queueDraw=()=>{
if(worker){
const rect=host.getBoundingClientRect()
worker.postMessage({size:[rect.width,rect.height,win.devicePixelRatio||1],dark:dark(),still:Boolean(reduced?.matches)})
return
}
if(!frame&&!nextFrameTimer)frame=win.requestAnimationFrame(draw)
}
const startWorker=()=>{
if(!useWorker||typeof win.Worker!=='function'||typeof canvas.transferControlToOffscreen!=='function')return false
let started=null
try{
workerUrl||=win.URL.createObjectURL(new win.Blob([claudeAsciiWaterWorkerSource()],{type:'text/javascript'}))
started=new win.Worker(workerUrl)
const offscreen=canvas.transferControlToOffscreen()
started.postMessage({canvas:offscreen},[offscreen])
worker=started
return true
}catch{
started?.terminate()
return false
}
}
const queueNextFrame=()=>{
const millisecondsUntilFrameIsDue=last+CLAUDE_ASCII_FRAME_MS-win.performance.now()
const timerDelay=millisecondsUntilFrameIsDue-CLAUDE_ASCII_FRAME_WAKE_MARGIN_MS
if(timerDelay<=0){
frame=win.requestAnimationFrame(draw)
return
}
nextFrameTimer=win.setTimeout(()=>{
nextFrameTimer=0
if(!disposed&&canvas)frame=win.requestAnimationFrame(draw)
},timerDelay)
}
const stopCanvas=()=>{
if(frame)win.cancelAnimationFrame(frame)
if(nextFrameTimer)win.clearTimeout(nextFrameTimer)
frame=nextFrameTimer=0
worker?.terminate()
canvas?.remove()
canvas=painter=worker=null
}
const detach=()=>{
stopCanvas()
sizer?.disconnect()
landing?.remove()
host?.removeAttribute('data-claude-ascii-host')
landing=host=null
}
const draw=now=>{
frame=0
if(disposed||!canvas||!painter)return
const still=Boolean(reduced?.matches)
if(!still&&now-last<CLAUDE_ASCII_FRAME_MS){frame=win.requestAnimationFrame(draw);return}
last=now
const rect=host.getBoundingClientRect()
painter.resize(rect.width,rect.height,win.devicePixelRatio||1)
painter.paint(now,dark(),still)
if(!still)queueNextFrame()
}
const place=()=>{
if(disposed)return
const group=zone()
if(!on()||!isEmpty(group))return detach()
if(host!==group){
detach()
host=group
host.setAttribute('data-claude-ascii-host','')
sizer?.observe(host)
}
const dock=host.querySelector("[data-slot='composer-dock']:not([data-popped-out])")
if(!dock){
landing?.remove()
}else if(landing?.parentElement!==dock){
landing??=makeLanding()
dock.append(landing)
}
if(landing)markLanding()
if(!drawing())return stopCanvas()
if(!canvas){
canvas=doc.createElement('canvas')
canvas.dataset.claudeAsciiBackdrop=''
canvas.setAttribute('aria-hidden','true')
}
if(canvas.parentElement!==host)host.prepend(canvas)
if(!worker&&!painter&&!startWorker())painter=claudeAsciiWater(canvas.getContext('2d'))
queueDraw()
}
const onPointer=event=>{
if(!canvas||reduced?.matches||!host?.contains(event.target))return
if(event.target.closest?.("button, a, input, textarea, [contenteditable='true'], [role='menu'], [data-slot='composer-root']"))return
const rect=host.getBoundingClientRect()
const ripple=[event.clientX-rect.left,event.clientY-rect.top,3]
if(worker)worker.postMessage({drop:ripple})
else{painter?.drop(...ripple);queueDraw()}
}
let pending=0
const schedule=()=>{if(!pending&&!disposed)pending=win.setTimeout(()=>{pending=0;place()},120)}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule)
const themeObserver=new win.MutationObserver(schedule)
themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['data-hermes-theme','data-hermes-mode','data-claude-chat-look','data-claude-ascii-glyphs']})
doc.addEventListener('visibilitychange',schedule)
doc.addEventListener('pointerdown',onPointer,true)
win.addEventListener('resize',schedule)
win.addEventListener('focus',schedule)
place()
const offAvatar=avatar?.subscribe?.(()=>{if(landing&&!disposed)markLanding()})
return()=>{
disposed=true
offAvatar?.()
if(given===undefined)avatar?.dispose?.()
observer.disconnect()
themeObserver.disconnect()
if(pending)win.clearTimeout(pending)
doc.removeEventListener('visibilitychange',schedule)
doc.removeEventListener('pointerdown',onPointer,true)
win.removeEventListener('resize',schedule)
win.removeEventListener('focus',schedule)
detach()
if(workerUrl)win.URL.revokeObjectURL(workerUrl)
}
}
const CLAUDE_SEARCH_TABS=[
{id:'all',label:'All'},
{id:'artifacts',label:'Artifacts',page:'nav.artifacts',note:'Artifacts live on Hermes’ Artifacts page.',button:'Open Artifacts'},
{id:'sessions',label:'Sessions'},
{id:'projects',label:'Projects'},
{id:'scheduled',label:'Scheduled',page:'nav.cron',note:'Scheduled jobs live on Hermes’ Scheduled jobs page.',button:'Open Scheduled jobs'}
]
function claudeAgeLabel(epoch,now=Date.now()){
const ms=!epoch?0:epoch>1e12?epoch:epoch*1000
if(!ms)return ''
const hours=(now-ms)/ 36e5
if(hours<1)return skinText('Past hour')
if(hours<24)return skinText('today')
if(hours<48)return skinText('Yesterday')
if(hours<24*7)return skinText('Past week')
if(hours<24*31)return skinText('Past month')
return skinText('Older')
}
const CLAUDE_SEARCH_SKIPPED_ACTIONS=/^(nav\.commandPalette|session\.(new|focusSearch)|session\.slot\..*|view\.tabSlot\..*|profile\.switch\..*|hud\..*|composer\.(send|newline|steer|queue|sendQueued|cancel|history|mention|slash|help)|view\.(terminalCopy|terminalPaste|findNext|findPrevious|selectionToComposer))$/
function installClaudeSearchDialog({host:api=host,runAction,listActions,settings=[],document:doc=globalThis.document,window:win=globalThis.window}={}){
const noop={open(){},dispose(){}}
if(!doc?.body||!win)return noop
let root=null,input=null,list=null,tabsEl=null,rowMenu=null,returnFocus=null
let tab='all',query='',selected=0,items=[],sessions=null,loading=false
let mirror=[],mirroring=false
const run=id=>{
if(typeof runAction!=='function')return
const result=runAction(id)
if(result&&result.ok===false)console.warn('[claude-chat-look] '+id+' refused',result.error)
}
const glyph=name=>{
const i=doc.createElement('i')
i.className='codicon codicon-'+name
i.setAttribute('aria-hidden','true')
return i
}
const kbd=text=>{const k=doc.createElement('kbd');k.textContent=text;return k}
const load=async()=>{
if(loading)return
loading=true
try{
const profile=String(api?.state?.profile?.get?.()||'default')
let page=null
try{
page=await win.hermesDesktop?.api?.({path:'/api/profiles/sessions?limit=200&offset=0&min_messages=0&archived=exclude&order=recent&profile='+encodeURIComponent(profile)+'&exclude_sources=cron'})
}catch{}
if(!Array.isArray(page?.sessions))page=await api?.listPersistedSessions?.(null,{profile,limit:500})
sessions=(page?.sessions||[]).filter(row=>row&&!row.archived&&!row.hidden&&!row.is_internal_child&&row.source!=='cron')
sessions.sort((a,b)=>(b.last_active||b.started_at||0)-(a.last_active||a.started_at||0))
}catch(error){
console.warn('[claude-chat-look] session list unavailable',error)
sessions=[]
}finally{
loading=false
if(root)render()
}
}
const projectOf=row=>row.git_repo_root||row.cwd||''
const baseName=path=>String(path).replace(/[\\/]+$/,'').split(/[\\/]/).pop()||path
const sessionItem=row=>({
kind:'session',
icon:projectOf(row)?'code':'comment',
title:row.title||row.preview||skinText('Untitled'),
meta:claudeAgeLabel(row.last_active||row.started_at),
kindLabel:skinText(projectOf(row)?'Code session':'Session'),
row,
run:()=>{close();Promise.resolve(api?.openSession?.(row.id)).catch(error=>console.warn('[claude-chat-look] openSession failed',error))}
})
const projects=()=>{
const byKey=new Map()
for(const row of sessions||[]){
const key=projectOf(row)
if(!key)continue
const entry=byKey.get(key)||{key,rows:[]}
entry.rows.push(row)
byKey.set(key,entry)
}
return[...byKey.values()].map(entry=>({
kind:'project',
icon:'folder-library',
title:baseName(entry.key),
meta:skinText(entry.rows.length===1?'session-count-one':'session-count',entry.rows.length)+' · '+claudeAgeLabel(entry.rows[0].last_active||entry.rows[0].started_at),
kindLabel:skinText('Project'),
run:()=>sessionItem(entry.rows[0]).run()
}))
}
const actions=()=>{
const newSession={kind:'action',icon:'add',title:skinText('new-session'),meta:'',kindLabel:skinText('Action'),run:()=>{close();run('session.new')}}
let allowed=[]
try{allowed=listActions?.()||[]}catch{}
const hermes=allowed.filter(action=>typeof action?.id==='string'&&!CLAUDE_SEARCH_SKIPPED_ACTIONS.test(action.id))
.map(action=>({kind:'action',icon:'zap',title:action.label||action.id,meta:'',kindLabel:skinText('Hermes action'),keywords:action.id,run:()=>{close();run(action.id)}}))
const palette={kind:'action',icon:'terminal',title:skinText('Hermes command palette'),meta:'Ctrl P',kindLabel:skinText('Action'),keywords:'all commands plugins',run:()=>{close();run('nav.commandPalette')}}
const known=new Set(mirror.map(row=>row.label.toLowerCase()))
return[newSession,...hermes.filter(item=>!known.has(item.title.toLowerCase())),palette]
}
const MIRROR='data-claude-palette-mirror'
const paletteRoot=()=>doc.querySelector('[cmdk-root]')
const hidePalette=on=>on?doc.documentElement.setAttribute(MIRROR,''):doc.documentElement.removeAttribute(MIRROR)
const nextFrame=()=>nextAnimationFrame(win)
const waitFor=async(test,ms)=>{
const end=Date.now()+ms
while(!test()&&Date.now()<end)await nextFrame()
return test()
}
const paletteRows=()=>[...(paletteRoot()?.querySelectorAll('[cmdk-item]')||[])]
const rowId=node=>String(node.dataset.value||'').split('\u0001')[1]||''
const readPalette=()=>paletteRows().map(node=>{
const words=[...node.querySelectorAll('span')].filter(span=>!span.children.length&&span.textContent.trim()).map(span=>span.textContent.trim())
return{
id:rowId(node),
label:words[0]||String(node.dataset.value||'').split('\u0001')[0],
detail:words[1]||'',
keys:[...node.querySelectorAll('kbd')].map(key=>key.textContent.trim()).join(' '),
group:node.closest('[cmdk-group]')?.querySelector('[cmdk-group-heading]')?.textContent.trim()||'Commands'
}
}).filter(row=>row.id)
const closePalette=async()=>{
if(!paletteRoot())return
run('nav.commandPalette')
await waitFor(()=>!paletteRoot(),600)
}
const snapshot=async opened=>{
if(mirroring)return
mirroring=true
hidePalette(true)
try{
if(!opened&&!paletteRoot())run('nav.commandPalette')
if(await waitFor(()=>paletteRows().length,800))mirror=readPalette()
await closePalette()
}finally{
hidePalette(false)
mirroring=false
if(root){render();input?.focus()}
}
}
const runPaletteRow=async row=>{
const again=query
let back=false
close()
hidePalette(true)
try{
run('nav.commandPalette')
const find=()=>paletteRows().find(node=>rowId(node)===row.id)
if(!(await waitFor(find,800)))return await closePalette()
find().click()
await nextFrame()
await nextFrame()
if(paletteRoot()&&find()){
await closePalette()
back=true
}
}finally{
hidePalette(false)
}
if(back)open(again)
}
const paletteItems=()=>mirror.filter(row=>row.id!=='nav-new'&&!row.id.startsWith('plugin:claude-chat-look:'))
.map(row=>({kind:'palette',icon:'symbol-event',title:row.label,meta:row.detail||row.keys,state:Boolean(row.detail),kindLabel:row.group,group:row.group,keywords:row.group+' '+row.detail,run:()=>runPaletteRow(row)}))
const skin=()=>settings.map(setting=>({kind:'setting',icon:'settings-gear',title:setting.label,meta:setting.detail(),state:!setting.opens,kindLabel:skinText('Setting'),keywords:setting.keywords.join(' '),run:()=>{if(setting.opens){close();setting.run()}else{setting.run();render()}}}))
const matches=item=>!query||(item.title+' '+(item.keywords||'')).toLowerCase().includes(query.toLowerCase())
const paletteGroups=()=>[...new Set(paletteItems().map(item=>item.group))].filter(group=>group!=='Projects')
const tabList=()=>[...CLAUDE_SEARCH_TABS,...paletteGroups().map(group=>({id:'palette:'+group,label:group,group})),{id:'actions',label:'Actions'},{id:'skin',label:'Claude Skin'}]
const sections=()=>{
const current=tabList().find(entry=>entry.id===tab)
if(current?.page)return[]
const palette=paletteItems().filter(matches)
if(current?.group)return[{heading:'',items:palette.filter(item=>item.group===current.group)}]
if(tab==='actions')return[{heading:'',items:actions().filter(matches)}]
if(tab==='skin')return[{heading:'',items:skin().filter(matches)}]
if(sessions===null&&(tab==='sessions'||tab==='projects'))return[{heading:'',items:[],loading:true}]
const hermesProjects=palette.filter(item=>item.group==='Projects')
if(tab==='sessions')return[{heading:'',items:sessions.map(sessionItem).filter(matches)}]
if(tab==='projects')return[{heading:'',items:[...hermesProjects,...projects().filter(matches)]}]
const groups=paletteGroups().map(group=>({heading:group,items:palette.filter(item=>item.group===group)}))
const recent=sessions===null?{heading:skinText('Recents'),items:[],loading:skinText('Loading…')}:query?{heading:skinText('Sessions'),items:sessions.map(sessionItem).filter(matches).slice(0,20)}:{heading:skinText('Recents'),items:sessions.slice(0,8).map(sessionItem)}
return[
recent,
{heading:skinText('Projects'),items:[...hermesProjects,...projects().filter(matches).slice(0,8)]},
...groups,
{heading:skinText('Actions'),items:actions().filter(matches)},
{heading:'Claude Skin',items:skin().filter(matches)}
].filter(section=>section.loading||section.items.length)
}
const closeRowMenu=()=>{rowMenu?.remove();rowMenu=null}
const openRowMenu=(item,anchor)=>{
closeRowMenu()
rowMenu=doc.createElement('div')
rowMenu.setAttribute('role','menu')
rowMenu.dataset.claudeSearchRowMenu=''
const head=doc.createElement('div')
head.dataset.claudeSearchRowMenuHead=''
const title=doc.createElement('strong')
title.textContent=item.title
const sub=doc.createElement('span')
sub.textContent=[item.kindLabel,item.meta].filter(Boolean).join(' · ')
head.append(title,sub)
rowMenu.append(head)
const entries=[[skinText('open'),item.run]]
if(item.kind==='session'){
const pinned=Boolean(item.row.pinned)
entries.push([skinText(pinned?'Unpin':'Pin'),()=>{
Promise.resolve()
.then(()=>api?.sessions?.pin?.(item.row.id,!pinned))
.catch(error=>{
console.warn('[claude-chat-look] pin failed',error)
item.row.pinned=pinned
render()
})
item.row.pinned=!pinned
closeRowMenu()
render()
}])
}
entries.forEach(([label,act],index)=>{
const button=doc.createElement('button')
button.type='button'
button.setAttribute('role','menuitem')
button.dataset.claudeSearchRowMenuItem=String(index+1)
const text=doc.createElement('span')
text.textContent=label
button.append(text,kbd(String(index+1)))
button.addEventListener('click',()=>act())
rowMenu.append(button)
})
root.append(rowMenu)
const rect=anchor.getBoundingClientRect()
const w=rowMenu.offsetWidth,h=rowMenu.offsetHeight
rowMenu.style.left=Math.round(rect.right+8+w>win.innerWidth-8?Math.max(8,rect.left-8-w):rect.right+8)+'px'
rowMenu.style.top=Math.round(Math.max(8,Math.min(rect.top-6,win.innerHeight-8-h)))+'px'
}
const renderTabs=()=>{
tabsEl.replaceChildren()
for(const entry of tabList()){
const button=doc.createElement('button')
button.type='button'
button.setAttribute('role','tab')
button.setAttribute('aria-selected',String(entry.id===tab))
button.textContent=entry.group?entry.label:skinText(entry.label)
button.addEventListener('click',()=>setTab(entry.id))
tabsEl.append(button)
}
}
const render=()=>{
if(!root)return
renderTabs()
closeRowMenu()
list.replaceChildren()
const current=tabList().find(entry=>entry.id===tab)||CLAUDE_SEARCH_TABS[0]
items=[]
if(current?.page){
const empty=doc.createElement('div')
empty.dataset.claudeSearchEmpty=''
const note=doc.createElement('p')
note.textContent=skinText(current.note)
const go=doc.createElement('button')
go.type='button'
go.textContent=skinText(current.button)
go.addEventListener('click',()=>{close();run(current.page)})
empty.append(note,go)
list.append(empty)
return
}
for(const section of sections()){
if(section.loading===true){
const wait=doc.createElement('div')
wait.dataset.claudeSearchEmpty=''
wait.textContent=skinText('Loading…')
list.append(wait)
continue
}
if(section.loading){
for(const text of[section.heading,section.loading]){
const line=doc.createElement('div')
line.dataset.claudeSearchHeading=''
line.textContent=text
list.append(line)
}
continue
}
if(section.heading){
const heading=doc.createElement('div')
heading.dataset.claudeSearchHeading=''
heading.textContent=section.heading
list.append(heading)
}
for(const item of section.items){
const index=items.push(item)-1
const row=doc.createElement('div')
row.setAttribute('role','option')
row.dataset.claudeSearchRow=''
if(item.state)row.dataset.claudeSearchState=''
row.setAttribute('aria-selected',String(index===selected))
const title=doc.createElement('span')
title.dataset.claudeSearchTitle=''
title.textContent=item.title
const meta=doc.createElement('span')
meta.dataset.claudeSearchMeta=''
meta.textContent=item.meta
const more=doc.createElement('button')
more.type='button'
more.setAttribute('aria-label',skinText('Actions'))
more.dataset.claudeSearchMore=''
more.append(glyph('ellipsis'))
more.addEventListener('click',event=>{event.stopPropagation();selected=index;openRowMenu(item,more)})
const enter=doc.createElement('span')
enter.dataset.claudeSearchEnter=''
enter.textContent='↵'
row.append(glyph(item.icon),title,meta,more,enter)
row.addEventListener('mousemove',()=>{if(selected!==index){selected=index;paintSelection(false)}})
row.addEventListener('click',()=>item.run())
list.append(row)
}
}
if(!items.length&&sessions!==null){
const empty=doc.createElement('div')
empty.dataset.claudeSearchEmpty=''
const note=doc.createElement('p')
note.textContent=skinText('no-results',current.group?current.label:skinText(current.label))
empty.append(note)
if(tab!=='all'){
const all=doc.createElement('button')
all.type='button'
all.textContent=skinText('Search all')
all.addEventListener('click',()=>setTab('all'))
empty.append(all)
}
list.append(empty)
}
}
const paintSelection=(scroll=true)=>{
const rows=list.querySelectorAll('[data-claude-search-row]')
list.querySelector("[data-claude-search-row][aria-selected='true']")?.setAttribute('aria-selected','false')
rows[selected]?.setAttribute('aria-selected','true')
if(scroll)rows[selected]?.scrollIntoView({block:'nearest'})
}
const setTab=id=>{
tab=id;selected=0;render();input?.focus()
tabsEl?.querySelector("[aria-selected='true']")?.scrollIntoView({block:'nearest',inline:'nearest'})
}
const onKey=event=>{
if(!root)return
if(rowMenu&&/^[1-9]$/.test(event.key)){
rowMenu.querySelector('[data-claude-search-row-menu-item="'+event.key+'"]')?.click()
event.preventDefault()
return
}
if(event.key==='Escape'){event.preventDefault();event.stopPropagation();return rowMenu?closeRowMenu():close()}
if(event.key==='Tab'){
const stops=[...root.querySelectorAll('input, button')].filter(node=>node.getClientRects().length)
if(!stops.length)return
const at=stops.indexOf(doc.activeElement)
if(at===-1||(event.shiftKey?at===0:at===stops.length-1)){
event.preventDefault()
stops[event.shiftKey?stops.length-1:0].focus()
}
return
}
if(event.isComposing||(event.target!==input&&event.target.closest?.('button, a, input, textarea, select, [contenteditable]')))return
if(event.key==='ArrowDown'||event.key==='ArrowUp'){
event.preventDefault()
if(!items.length)return
selected=(selected+(event.key==='ArrowDown'?1:-1)+items.length)%items.length
closeRowMenu()
paintSelection()
return
}
if((event.key==='ArrowLeft'||event.key==='ArrowRight')&&!query){
event.preventDefault()
const list=tabList(),at=list.findIndex(entry=>entry.id===tab)
setTab(list[(at+(event.key==='ArrowRight'?1:-1)+list.length)%list.length].id)
return
}
if(event.key==='Enter'){
event.preventDefault()
const item=items[selected]
if(!item)return
if(event.altKey){
const anchor=list.querySelectorAll('[data-claude-search-more]')[selected]
if(anchor)openRowMenu(item,anchor)
}else item.run()
}
}
const close=()=>{
closeRowMenu()
const inside=root&&(root.contains(doc.activeElement)||doc.activeElement===doc.body)
root?.remove()
root=input=list=tabsEl=null
doc.removeEventListener('keydown',onKey,true)
if(inside&&returnFocus?.isConnected)returnFocus.focus?.({preventScroll:true})
returnFocus=null
}
const open=(initial='',paletteOpen=false)=>{
if(root){if(paletteOpen===true)snapshot(true);return input?.focus()}
returnFocus=doc.activeElement&&doc.activeElement!==doc.body?doc.activeElement:null
tab='all';query=typeof initial==='string'?initial:'';selected=0
root=doc.createElement('div')
root.dataset.claudeSearchDialog=''
root.addEventListener('pointerdown',event=>{
if(rowMenu&&!rowMenu.contains(event.target)&&!event.target.closest?.('[data-claude-search-more]'))closeRowMenu()
if(event.target===root)close()
})
const panel=doc.createElement('div')
panel.setAttribute('role','dialog')
panel.setAttribute('aria-label',skinText('search'))
panel.setAttribute('aria-modal','true')
panel.dataset.claudeSearchPanel=''
const head=doc.createElement('div')
head.dataset.claudeSearchHead=''
input=doc.createElement('input')
input.type='text'
input.placeholder=skinText('search')
input.setAttribute('aria-label',skinText('search'))
input.addEventListener('input',()=>{query=input.value.trim();selected=0;render()})
const x=doc.createElement('button')
x.type='button'
x.setAttribute('aria-label',skinText('close'))
x.dataset.claudeSearchClose=''
x.append(glyph('close'))
x.addEventListener('click',close)
head.append(input,x)
tabsEl=doc.createElement('div')
tabsEl.setAttribute('role','tablist')
tabsEl.dataset.claudeSearchTabs=''
list=doc.createElement('div')
list.setAttribute('role','listbox')
list.dataset.claudeSearchList=''
const foot=doc.createElement('div')
foot.dataset.claudeSearchFoot=''
for(const[label,...keys]of[['close','Esc'],['Change type','←','→'],['Actions','Alt','↵']]){
const hint=doc.createElement('span')
hint.append(skinText(label),...keys.map(kbd))
foot.append(hint)
}
panel.append(head,tabsEl,list,foot)
root.append(panel)
doc.body.append(root)
doc.addEventListener('keydown',onKey,true)
input.value=query
render()
input.focus()
load()
snapshot(paletteOpen===true)
}
const customised=()=>{
try{
const binds=JSON.parse(win.localStorage?.getItem('hermes.desktop.keybinds')||'{}')||{}
return Object.hasOwn(binds,'nav.commandPalette')||Object.values(binds).some(combos=>Array.isArray(combos)&&combos.some(combo=>/^(mod|ctrl|meta|cmd)\+k$/i.test(String(combo))))
}catch{
return false
}
}
const onChord=event=>{
if(doc.documentElement.dataset.claudeChatLook!=='true'||!event.defaultPrevented)return
if(String(event.key).toLowerCase()!=='k'||event.altKey||event.shiftKey||event.isComposing)return
const mac=/Mac/i.test(win.navigator?.platform||'')
if(mac?!event.metaKey||event.ctrlKey:!event.ctrlKey||event.metaKey)return
if(doc.querySelector('[cmdk-root]')||/settings/.test(win.location?.hash||'')||customised())return
hidePalette(true)
open('',true)
}
win.addEventListener('keydown',onChord,true)
const dispose=()=>{
win.removeEventListener('keydown',onChord,true)
hidePalette(false)
close()
}
return{open,close,dispose}
}
const CLAUDE_NAV_STORAGE_KEY='claude-chat-look.sidebar.visible'
const CLAUDE_NAV_ALWAYS='sidebar-nav-new-session'
const CLAUDE_NAV_DEFAULT_VISIBLE=3
function moveMenuFocus(menu,event){
if(!menu||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return false
const focused=menu.ownerDocument.activeElement
if(!menu.contains(focused))return false
const rows=[...menu.querySelectorAll("[role='menuitem'], [role='menuitemradio'], [data-claude-picker-item]")]
.filter(row=>!row.disabled&&row.getAttribute('aria-disabled')!=='true'&&row.getClientRects().length)
if(!rows.length)return false
const at=rows.indexOf(focused)
let next=0
if(event.key==='End')next=rows.length-1
else if(event.key==='ArrowDown')next=(at+1)%rows.length
else if(event.key==='ArrowUp')next=at<=0?rows.length-1:at-1
event.preventDefault()
event.stopPropagation()
rows[next].focus()
return true
}
function installClaudeSidebarMore({document:doc=globalThis.document,window:win=globalThis.window,runAction,openSearch}={}){
if(!doc?.body||!win)return()=>{}
let frame=0,disposed=false,moreItem=null,menu=null,editor=null,menuByHover=false,hoverTimer=0,unhoverTimer=0
const readVisible=()=>{
try{
const raw=readSkinStoredText(win,CLAUDE_NAV_STORAGE_KEY)
const list=raw?JSON.parse(raw):null
return Array.isArray(list)?new Set(list.filter(id=>typeof id==='string')):null
}catch{return null}
}
let visible=readVisible()
const writeVisible=()=>{
writeSkinStoredText(win,CLAUDE_NAV_STORAGE_KEY,JSON.stringify([...visible]))
}
const navList=()=>doc.querySelector("[data-tour='sessions-sidebar'] ul[data-sidebar='menu']:has([data-tour^='sidebar-nav-'])")
const entries=list=>[...list.children].map(li=>{
const label=li.querySelector("[data-tour^='sidebar-nav-']")
if(!label)return null
const button=li.querySelector("[data-sidebar='menu-button']")
const glyph=button?.querySelector('.codicon')
const icon=[...(glyph?.classList||[])].find(name=>name.startsWith('codicon-'))||''
return{id:label.getAttribute('data-tour'),label:label.textContent.trim(),icon,li,button}
}).filter(Boolean)
const isShown=(entry,index)=>entry.id===CLAUDE_NAV_ALWAYS||(visible?visible.has(entry.id):index<=CLAUDE_NAV_DEFAULT_VISIBLE)
const glyphOf=icon=>{
const glyph=doc.createElement('i')
glyph.className='codicon '+(icon||'codicon-circle-small')
glyph.setAttribute('aria-hidden','true')
return glyph
}
const giveBack=surface=>{
const at=doc.activeElement
const inside=surface&&(surface.contains(at)||at===doc.body)
surface?.remove()
if(inside&&moreItem?.isConnected)moreItem.querySelector('button')?.focus({preventScroll:true})
}
const closeMenu=()=>{
const was=menu
menu=null
win.clearTimeout(hoverTimer)
win.clearTimeout(unhoverTimer)
hoverTimer=unhoverTimer=0
if(menuByHover)was?.remove()
else giveBack(was)
menuByHover=false
moreItem?.querySelector('button')?.setAttribute('aria-expanded','false')
}
const closeEditor=()=>{const was=editor;editor=null;giveBack(was)}
const openEditor=()=>{
closeMenu()
closeEditor()
const list=navList()
if(!list)return
const all=entries(list)
if(!visible)visible=new Set(all.filter(isShown).map(entry=>entry.id))
editor=doc.createElement('div')
editor.dataset.claudeSidebarEditor=''
const panel=doc.createElement('div')
panel.setAttribute('role','dialog')
panel.setAttribute('aria-modal','true')
panel.setAttribute('aria-label',skinText('edit-sidebar'))
panel.dataset.claudeSidebarEditorPanel=''
const head=doc.createElement('div')
head.dataset.claudeSidebarEditorHead=''
const title=doc.createElement('h2')
title.textContent=skinText('edit-sidebar')
const close=doc.createElement('button')
close.type='button'
close.setAttribute('aria-label',skinText('close'))
close.dataset.claudeSidebarEditorClose=''
close.append(glyphOf('codicon-close'))
close.addEventListener('click',closeEditor)
head.append(title,close)
const note=doc.createElement('p')
note.textContent=skinText('edit-sidebar-note')
const rows=doc.createElement('div')
rows.dataset.claudeSidebarEditorRows=''
for(const entry of all){
const row=doc.createElement('label')
row.dataset.claudeSidebarEditorRow=''
const box=doc.createElement('input')
box.type='checkbox'
box.disabled=entry.id===CLAUDE_NAV_ALWAYS
box.checked=box.disabled||visible.has(entry.id)
box.addEventListener('change',()=>{
if(box.checked)visible.add(entry.id)
else visible.delete(entry.id)
writeVisible()
schedule()
})
const text=doc.createElement('span')
text.textContent=entry.label
row.append(box,glyphOf(entry.icon),text)
rows.append(row)
}
const foot=doc.createElement('div')
foot.dataset.claudeSidebarEditorFoot=''
const done=doc.createElement('button')
done.type='button'
done.textContent=skinText('done')
done.dataset.claudeSidebarEditorDone=''
done.addEventListener('click',closeEditor)
foot.append(done)
panel.append(head,note,rows,foot)
editor.append(panel)
editor.addEventListener('pointerdown',event=>{if(event.target===editor)closeEditor()})
doc.body.append(editor)
done.focus()
}
const openMenu=how=>{
const hover=how==='hover'
if(menu){
if(hover)return
if(menuByHover){menuByHover=false;menu.querySelector('button')?.focus();return}
return closeMenu()
}
const list=navList()
if(!list||!moreItem)return
const all=entries(list)
menuByHover=hover
menu=doc.createElement('div')
menu.addEventListener('pointerenter',onHoverIn)
menu.addEventListener('pointerleave',onHoverOut)
menu.addEventListener('focusout',event=>{
const to=event.relatedTarget
if(!menu||!to||menu.contains(to)||moreItem?.contains(to))return
closeMenu()
moreItem?.querySelector('button')?.focus()
})
menu.setAttribute('role','menu')
menu.dataset.claudeAccountMenu=''
menu.dataset.claudeMoreMenu=''
const add=(label,icon,run)=>{
const item=doc.createElement('button')
item.type='button'
item.setAttribute('role','menuitem')
item.dataset.claudeAccountItem=''
const text=doc.createElement('span')
text.dataset.claudeAccountLabel=''
text.textContent=label
if(icon)item.append(glyphOf(icon))
item.append(text)
item.addEventListener('click',()=>{closeMenu();run()})
menu.append(item)
}
const hidden=all.filter((entry,index)=>!isShown(entry,index))
for(const entry of hidden)add(entry.label,entry.icon,()=>entry.button?.click())
if(hidden.length){
const separator=doc.createElement('div')
separator.setAttribute('role','separator')
separator.dataset.claudeAccountSeparator=''
menu.append(separator)
}
add(skinText('edit-sidebar')+'…',hidden.length?'codicon-blank':'',openEditor)
doc.body.append(menu)
const rect=moreItem.getBoundingClientRect()
const width=menu.offsetWidth,height=menu.offsetHeight
const left=rect.right+4+width>win.innerWidth-8?rect.left-4-width:rect.right+4
menu.style.left=Math.round(Math.max(8,left))+'px'
menu.style.top=Math.round(Math.max(8,Math.min(rect.top,win.innerHeight-height-8)))+'px'
moreItem.querySelector('button')?.setAttribute('aria-expanded','true')
if(!hover)menu.querySelector('button')?.focus()
}
const onHoverIn=event=>{
if(event.pointerType==='touch')return
win.clearTimeout(unhoverTimer)
unhoverTimer=0
if(menu||hoverTimer)return
hoverTimer=win.setTimeout(()=>{hoverTimer=0;if(!disposed)openMenu('hover')},100)
}
const onHoverOut=event=>{
if(event.pointerType==='touch')return
win.clearTimeout(hoverTimer)
hoverTimer=0
if(menu&&menuByHover&&!unhoverTimer)unhoverTimer=win.setTimeout(()=>{unhoverTimer=0;if(menuByHover)closeMenu()},150)
}
const buildMore=template=>{
const li=doc.createElement('li')
li.className=template?.className||''
li.dataset.claudeNavMore=''
const button=doc.createElement('button')
button.type='button'
button.className=template?.querySelector("[data-sidebar='menu-button']")?.className||''
button.dataset.claudeNavMoreButton=''
button.setAttribute('aria-haspopup','menu')
button.setAttribute('aria-expanded','false')
const text=doc.createElement('span')
text.className='min-w-0 truncate'
text.textContent=skinText('more')
button.append(glyphOf('codicon-chevron-right'),text)
button.addEventListener('click',()=>openMenu('click'))
button.addEventListener('pointerenter',onHoverIn)
button.addEventListener('pointerleave',onHoverOut)
li.append(button)
return li
}
const markCurrent=all=>{
const button=moreItem?.querySelector('button')
const label=button?.querySelector('span')
if(!button||!label)return
const current=all.find((entry,index)=>!isShown(entry,index)&&entry.button?.classList.contains('bg-(--ui-control-active-background)'))
const text=current?current.label:skinText('more')
if(label.textContent!==text)label.textContent=text
if(button.hasAttribute('data-claude-current')!==Boolean(current))button.toggleAttribute('data-claude-current',Boolean(current))
}
const isClaude=()=>doc.documentElement.dataset.claudeChatLook==='true'
const setPlaceholder=(input,text)=>{
if(!input)return
if(isClaude()&&input.placeholder!==text){
if(!('claudeNativePlaceholder' in input.dataset))input.dataset.claudeNativePlaceholder=input.placeholder
input.placeholder=text
}else if(!isClaude()&&'claudeNativePlaceholder' in input.dataset){
input.placeholder=input.dataset.claudeNativePlaceholder
delete input.dataset.claudeNativePlaceholder
}
}
const placePaletteFoot=()=>{
const dialog=doc.querySelector("[role='dialog']:has(> [cmdk-root])")
if(!dialog)return
setPlaceholder(dialog.querySelector('[cmdk-input]'),skinText('search'))
if(dialog.querySelector('[data-claude-palette-foot]'))return
const foot=doc.createElement('div')
foot.dataset.claudePaletteFoot=''
foot.setAttribute('aria-hidden','true')
for(const[label,...keys]of[['close','Esc'],['navigate','↑','↓'],['open','↵']]){
const hint=doc.createElement('span')
hint.append(skinText(label))
for(const key of keys){
const kbd=doc.createElement('kbd')
kbd.textContent=key
hint.append(kbd)
}
foot.append(hint)
}
dialog.append(foot)
}
const placeSearch=()=>{
setPlaceholder(doc.querySelector(localizedLabels("[data-tour='sessions-sidebar'] input[aria-label='Search sessions']")),skinText('search'))
placePaletteFoot()
}
const onSearchPointer=event=>{
if(!isClaude())return
const field=event.target?.closest?.(localizedLabels("[data-tour='sessions-sidebar'] div:has(> input[aria-label='Search sessions'])"))
if(!field||event.target.closest('button')||field.querySelector('input')?.value)return
event.preventDefault()
event.stopPropagation()
if(typeof openSearch==='function')return openSearch()
if(typeof runAction!=='function')return
const result=runAction('nav.commandPalette')
if(result&&result.ok===false)console.warn('[claude-chat-look] nav.commandPalette refused',result.error)
}
const place=()=>{
frame=0
if(disposed)return
placeSearch()
const list=navList()
if(!list)return
const all=entries(list)
all.forEach((entry,index)=>{
const hide=!isShown(entry,index)
if(hide!==entry.li.hasAttribute('data-claude-nav-hidden'))entry.li.toggleAttribute('data-claude-nav-hidden',hide)
})
if(!moreItem)moreItem=buildMore(all[0]?.li)
if(moreItem.parentElement!==list||list.lastElementChild!==moreItem)list.append(moreItem)
markCurrent(all)
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const onPointer=event=>{if(menu&&!menu.contains(event.target)&&!moreItem?.contains(event.target))closeMenu()}
const onKey=event=>{
if(event.key==='Tab'&&editor){
const stops=[...editor.querySelectorAll('input, button')].filter(node=>!node.disabled&&node.getClientRects().length)
const at=stops.indexOf(doc.activeElement)
if(stops.length&&(at===-1||(event.shiftKey?at===0:at===stops.length-1))){
event.preventDefault()
stops[event.shiftKey?stops.length-1:0].focus()
}
return
}
if(moveMenuFocus(menu,event))return
if(event.key!=='Escape'||(!editor&&!menu))return
event.preventDefault()
event.stopPropagation()
if(editor)closeEditor()
else closeMenu()
}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule)
const themeObserver=new win.MutationObserver(schedule)
themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['data-hermes-theme']})
const stopLanguage=onSkinLanguageChange(win,schedule)
doc.addEventListener('pointerdown',onPointer,true)
doc.addEventListener('pointerdown',onSearchPointer,true)
doc.addEventListener('keydown',onKey,true)
place()
return()=>{
disposed=true
observer.disconnect()
themeObserver.disconnect()
stopLanguage()
doc.removeEventListener('pointerdown',onSearchPointer,true)
for(const foot of doc.querySelectorAll('[data-claude-palette-foot]'))foot.remove()
if(frame)win.cancelAnimationFrame(frame)
doc.removeEventListener('pointerdown',onPointer,true)
doc.removeEventListener('keydown',onKey,true)
closeMenu()
closeEditor()
for(const input of doc.querySelectorAll('input[data-claude-native-placeholder]')){
input.placeholder=input.dataset.claudeNativePlaceholder
delete input.dataset.claudeNativePlaceholder
}
moreItem?.remove()
moreItem=null
for(const li of doc.querySelectorAll('[data-claude-nav-hidden]'))li.removeAttribute('data-claude-nav-hidden')
}
}
const CLAUDE_TITLE_TAB="[data-zone-tabstrip='grp-main'] [role='tab']:is([aria-selected='true'], [data-active='true'])"
const CLAUDE_TITLE_TAB_ONLY=[['Reload','zones.reload'],['Close','common.close'],['Close others','zones.closeOthers'],['Close to the right','zones.closeToRight'],['Close all','zones.closeAll'],['Hide tab bar','sidebar.row.hideTabBar']]
const CLAUDE_TITLE_TIP_MAX=80
function claudeTitleTip(title){
const name=String(title||'').trim()
if(!name)return skinText('more-options')
return skinText('more-options-for',name.length<=CLAUDE_TITLE_TIP_MAX?name:name.slice(0,CLAUDE_TITLE_TIP_MAX-1).trimEnd()+'…')
}
function installClaudeTitleMenu({document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
let frame=0,disposed=false,chevron=null,pending=0,title=null,editing=null,proxying=false
const root=doc.documentElement
const isClaude=()=>root.getAttribute('data-claude-chat-look')==='true'
const renameable=tab=>Boolean(tab.closest('[data-tree-group]')?.matches('[data-claude-has~="slot-message"]'))
const unmark=span=>{
span.removeAttribute('data-claude-title-rename')
span.removeAttribute('aria-label')
}
const label=()=>{
const name=title?.textContent.trim()||''
if(title)setAttributeIfChanged(title,'aria-label',skinText('rename-session',name))
if(chevron){
setAttributeIfChanged(chevron,'aria-label',name?skinText('more-options-for',name):skinText('more-options'))
setAttributeIfChanged(chevron,'data-claude-tip',claudeTitleTip(name))
}
}
const tidy=menu=>{
menu.dataset.claudeTitleMenu=''
const kids=[...menu.children]
for(const item of kids){
if(item.getAttribute('role')==='separator')continue
const text=item.textContent.trim()
const hide=CLAUDE_TITLE_TAB_ONLY.some(([english,key])=>hermesTexts(english,key).includes(text))
if(hide!==item.hasAttribute('data-claude-title-menu-hidden'))item.toggleAttribute('data-claude-title-menu-hidden',hide)
}
let seen=false
kids.forEach((item,index)=>{
if(item.getAttribute('role')!=='separator'){if(!item.hasAttribute('data-claude-title-menu-hidden'))seen=true;return}
const next=kids.slice(index+1).find(k=>!k.hasAttribute('data-claude-title-menu-hidden'))
item.toggleAttribute('data-claude-title-menu-hidden',!seen||!next||next.getAttribute('role')==='separator')
})
}
const findMenu=(tries,fromChevron=true)=>{
pending=0
const menu=[...doc.querySelectorAll("[role='menu']")].pop()
if(menu){tidy(menu);if(fromChevron)chevron?.setAttribute('aria-expanded','true');return}
if(tries>0)pending=win.requestAnimationFrame(()=>findMenu(tries-1,fromChevron))
}
const open=event=>{
event.preventDefault()
event.stopPropagation()
const tab=chevron?.closest("[role='tab']")
if(!tab)return
const rect=chevron.getBoundingClientRect()
tab.dispatchEvent(new win.MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:Math.round(rect.left)-2,clientY:Math.round(rect.bottom+4)}))
if(pending)win.cancelAnimationFrame(pending)
findMenu(10)
}
const onContextMenu=event=>{
if(!event.isTrusted||proxying||!isClaude()||!event.target?.closest?.(CLAUDE_TITLE_TAB))return
if(pending)win.cancelAnimationFrame(pending)
pending=win.requestAnimationFrame(()=>findMenu(10,false))
}
const swallow=event=>event.stopPropagation()
const build=()=>{
const button=doc.createElement('button')
button.type='button'
button.dataset.claudeTitleChevron=''
button.setAttribute('aria-label','More options')
button.setAttribute('aria-haspopup','menu')
button.setAttribute('aria-expanded','false')
const glyph=doc.createElement('i')
glyph.className='codicon codicon-chevron-down'
glyph.setAttribute('aria-hidden','true')
button.append(glyph)
button.addEventListener('pointerdown',swallow)
button.addEventListener('mousedown',swallow)
button.addEventListener('click',open)
return button
}
const nextFrame=()=>nextAnimationFrame(win)
const waitFor=async(find,frames)=>{
for(let i=0;i<frames&&!disposed;i++){const found=find();if(found)return found;await nextFrame()}
return find()
}
const renameThroughHermes=async(tab,name)=>{
proxying=true
root.setAttribute('data-claude-title-proxy','')
try{
const box=tab.getBoundingClientRect()
tab.dispatchEvent(new win.MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:Math.round(box.left),clientY:Math.round(box.bottom)}))
let menu=null
const item=await waitFor(()=>{
menu=[...doc.querySelectorAll("[role='menu']")].pop()||null
return menu&&[...menu.querySelectorAll("[role='menuitem']")].find(row=>row.querySelector('.codicon-edit')||/^Rename\b/.test(row.textContent.trim()))
},20)
if(!item){menu?.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return}
item.click()
const input=await waitFor(()=>doc.querySelector("[data-slot='dialog-content'] input:not([type='hidden'])"),30)
if(!input)return
const dialog=input.closest("[data-slot='dialog-content']")
Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype,'value').set.call(input,name)
input.dispatchEvent(new win.Event('input',{bubbles:true}))
await nextFrame()
await nextFrame()
const buttons=[...dialog.querySelectorAll('button')].filter(button=>button.getAttribute('data-slot')!=='dialog-close-button')
const saveWords=hermesTexts('Save','common.save')
const save=buttons.find(button=>saveWords.includes(button.textContent.trim()))||buttons.pop()
save?.click()
if(save){
await waitFor(()=>!dialog.isConnected||save.disabled,10)
await waitFor(()=>!dialog.isConnected||!save.disabled,3600)
}
if(dialog.getAttribute('data-state')!=='open')await waitFor(()=>!dialog.isConnected,60)
}finally{
proxying=false
root.removeAttribute('data-claude-title-proxy')
}
}
const finish=save=>{
const edit=editing
if(!edit)return
editing=null
const next=edit.input.value.trim()
edit.input.remove()
edit.tab.removeAttribute('data-claude-title-editing')
if(save&&next&&next!==edit.before&&edit.tab.isConnected&&!disposed)renameThroughHermes(edit.tab,next)
}
const startEdit=span=>{
if(editing||proxying)return
const tab=span.closest("[role='tab']")
if(!tab)return
const before=span.textContent.trim()
const box=span.getBoundingClientRect(),style=win.getComputedStyle(span)
const input=doc.createElement('input')
input.type='text'
input.dataset.claudeTitleEdit=''
input.value=before
input.size=Math.min(Math.max(before.length,1),30)
input.spellcheck=false
input.setAttribute('aria-label','Session title')
input.style.font=style.font
input.style.letterSpacing=style.letterSpacing
const left=box.left+(parseFloat(style.paddingLeft)||0)
const strip=tab.closest('[data-zone-tabstrip]')?.getBoundingClientRect()
input.style.left=left+'px'
input.style.top=box.top+'px'
input.style.height=box.height+'px'
input.style.maxWidth=Math.max(80,(strip?strip.right:win.innerWidth)-left-8)+'px'
input.addEventListener('pointerdown',swallow)
input.addEventListener('keydown',event=>{
event.stopPropagation()
if(event.isComposing)return
if(event.key==='Enter'){event.preventDefault();finish(true)}
else if(event.key==='Escape'){event.preventDefault();finish(false)}
})
input.addEventListener('blur',()=>finish(true))
editing={input,tab,before}
tab.setAttribute('data-claude-title-editing','')
doc.body.append(input)
input.focus({preventScroll:true})
input.select()
}
const onClick=event=>{
if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!isClaude())return
const span=event.target?.closest?.('[data-claude-title-rename]')
if(span&&span===title&&span.closest(CLAUDE_TITLE_TAB))startEdit(span)
}
const onOver=event=>{if(title&&event.target?.closest?.(CLAUDE_TITLE_TAB))label()}
const place=()=>{
frame=0
if(disposed)return
if(chevron?.getAttribute('aria-expanded')==='true'&&!doc.querySelector('[data-claude-title-menu]'))chevron.setAttribute('aria-expanded','false')
const content=isClaude()?doc.querySelector(CLAUDE_TITLE_TAB+' > .pane-tab-content'):null
const span=content&&renameable(content.parentElement)?content.querySelector(':scope > :is(span, button) > span.truncate'):null
if(title&&title!==span)unmark(title)
title=span
if(title)setAttributeIfChanged(title,'data-claude-title-rename','')
if(editing&&(!editing.tab.isConnected||!editing.tab.matches(CLAUDE_TITLE_TAB)||!isClaude()))finish(false)
if(!content){chevron?.remove();return}
if(!chevron)chevron=build()
if(content.lastElementChild!==chevron)content.append(chevron)
label()
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','data-active','data-claude-has']})
const lookObserver=new win.MutationObserver(schedule)
lookObserver.observe(root,{attributes:true,attributeFilter:['data-claude-chat-look']})
const stopLanguage=onSkinLanguageChange(win,schedule)
doc.addEventListener('click',onClick,true)
doc.addEventListener('contextmenu',onContextMenu,true)
doc.addEventListener('pointerover',onOver,true)
place()
return()=>{
disposed=true
observer.disconnect()
lookObserver.disconnect()
stopLanguage()
doc.removeEventListener('click',onClick,true)
doc.removeEventListener('contextmenu',onContextMenu,true)
doc.removeEventListener('pointerover',onOver,true)
if(frame)win.cancelAnimationFrame(frame)
if(pending)win.cancelAnimationFrame(pending)
finish(false)
if(title)unmark(title)
title=null
chevron?.remove()
chevron=null
root.removeAttribute('data-claude-title-proxy')
}
}
const CLAUDE_THINK_PHRASES=[[60,'think-60'],[45,'think-45'],[30,'think-30'],[15,'think-15'],[0,'think-0']]
const CLAUDE_LIVE_PROMPT_ID=/^user-(?!inflight-|queued-|pending-)/
function claudeTimerSeconds(text){
const match=/^(?:(\d+)s|(\d+):(\d{2}))$/.exec(String(text||'').trim())
if(!match)return null
return match[1]!==undefined?Number(match[1]):Number(match[2])*60+Number(match[3])
}
function claudeThoughtFor(seconds){
if(seconds<60)return skinText('think-done',`${seconds}s`)
const minutes=Math.floor(seconds / 60),restSeconds=seconds%60
if(minutes<60)return skinText('think-done',restSeconds?`${minutes}m ${restSeconds}s`:`${minutes}m`)
const hours=Math.floor(minutes / 60),restMinutes=minutes%60
return skinText('think-done',restMinutes?`${hours}h ${restMinutes}m`:`${hours}h`)
}
function claudeThinkPhrase(label,timer){
const text=String(label||'').trim()
if(hermesTexts('Thinking','assistant.thread.thinking').includes(text)){
const seconds=claudeTimerSeconds(timer)??0
return skinText(CLAUDE_THINK_PHRASES.find(([from])=>seconds>=from)[1])
}
const settled=hermesLabelArgument(text,'Thought for \u0000','assistant.thread.thoughtFor')
const seconds=settled?claudeTimerSeconds(settled):null
return seconds===null?null:claudeThoughtFor(seconds)
}
function installClaudeTranscript({document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
const root=doc.documentElement
let frame=0,ticker=0,disposed=false
const entering=new Set()
const active=()=>root.getAttribute('data-claude-chat-look')==='true'
const clearThinking=()=>{
for(const label of doc.querySelectorAll('[data-claude-think-phrase]'))label.removeAttribute('data-claude-think-phrase')
}
const clearEntering=()=>{
for(const user of entering)user.removeAttribute('data-claude-enter')
entering.clear()
}
let settledDisclosures=new WeakSet()
const relabel=()=>{
let pending=false
for(const disclosure of doc.querySelectorAll('[data-slot="aui_thinking-disclosure"]')){
if(settledDisclosures.has(disclosure))continue
const header=disclosure.firstElementChild
if(!header||header.matches('[data-slot="aui_thinking-body"]'))continue
const spans=[...header.querySelectorAll('span')]
const thinkingWords=hermesTexts('Thinking','assistant.thread.thinking')
const isThinking=span=>thinkingWords.includes(span.textContent.trim())
const label=spans.find(span=>!span.firstElementChild&&(isThinking(span)||hermesLabelArgument(span.textContent.trim(),'Thought for \u0000','assistant.thread.thoughtFor')))
if(!label)continue
const timer=spans.filter(span=>span!==label&&claudeTimerSeconds(span.textContent)!==null).at(-1)
const phrase=claudeThinkPhrase(label.textContent,timer?.textContent)
if(isThinking(label))pending=true
else settledDisclosures.add(disclosure)
if(!phrase)label.removeAttribute('data-claude-think-phrase')
else if(label.getAttribute('data-claude-think-phrase')!==phrase)label.setAttribute('data-claude-think-phrase',phrase)
}
return pending
}
const tick=()=>{
if(disposed||!active()){win.clearInterval(ticker);ticker=0;return}
if(!relabel()){win.clearInterval(ticker);ticker=0}
}
const run=()=>{
frame=0
if(disposed)return
settledDisclosures=new WeakSet()
if(!active()){clearThinking();clearEntering();return}
if(relabel()&&!ticker)ticker=win.setInterval(tick,1000)
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(run)}
const enter=user=>{
if(!active()||!CLAUDE_LIVE_PROMPT_ID.test(user.getAttribute('data-message-id')||''))return
user.setAttribute('data-claude-enter','')
entering.add(user)
const done=()=>{
user.removeAttribute('data-claude-enter')
entering.delete(user)
}
user.addEventListener('animationend',done,{once:true})
win.setTimeout(done,600)
}
const THINKING='[data-slot="aui_thinking-disclosure"]'
const USER='[data-slot="aui_user-message-root"]'
const observer=new win.MutationObserver(records=>{
let thinking=false
const users=[]
for(const record of records){
if(record.type==='attributes'){
if(record.target===root)thinking=true
continue
}
const target=record.target.nodeType===1?record.target:record.target.parentElement
if(!target?.closest('[data-slot="aui_thread-viewport"]'))continue
if(target.closest(THINKING)&&!target.closest('[data-slot="aui_thinking-body"]'))thinking=true
for(const node of record.addedNodes){
if(node.nodeType!==1)continue
if(node.matches(USER))users.push(node)
else if(node.firstElementChild)users.push(...node.querySelectorAll(USER))
if(!thinking&&(node.matches(THINKING)||(node.firstElementChild&&node.querySelector(THINKING))))thinking=true
}
}
if(users.length===1)enter(users[0])
if(thinking)schedule()
})
observer.observe(doc.body,{childList:true,subtree:true})
observer.observe(root,{attributes:true,attributeFilter:['data-claude-chat-look']})
schedule()
return()=>{
disposed=true
observer.disconnect()
if(frame)win.cancelAnimationFrame(frame)
win.clearInterval(ticker)
clearThinking()
clearEntering()
}
}
const CLAUDE_MODEL_TRIGGER="[data-slot='composer-root'] button[data-tour='model-pill']"
const CLAUDE_EFFORT_TRIGGER="[data-slot='composer-root'] button[data-testid='reasoning-pill']"
const CLAUDE_EFFORT_WORDS={Min:'effort-minimal',Med:'effort-medium',XHigh:'effort-xhigh','X-High':'effort-xhigh','Extra':'effort-xhigh'}
function claudeEffortWord(label){
const text=String(label||'').trim()
const effortWord=hermesTexts('Effort','shell.modelOptions.effort').find(word=>text.startsWith(word)&&/^\s*:/.test(text.slice(word.length)))
const short=(effortWord?text.slice(effortWord.length).replace(/^\s*:/,''):text).trim()
return CLAUDE_EFFORT_WORDS[short]?skinText(CLAUDE_EFFORT_WORDS[short]):short
}
function claudeBesideLeft(menuBox,width,viewport){
if(menuBox.right+4+width<=viewport-8)return menuBox.right+4
if(menuBox.left-4-width>=8)return menuBox.left-4-width
return Math.max(8,viewport-8-width)
}
function installClaudeModelPill({document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
let frame=0,disposed=false,passEffort=false
const isClaude=()=>doc.documentElement.dataset.claudeChatLook==='true'
const press=el=>{
for(const type of['pointerdown','mousedown','pointerup','mouseup'])el.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,button:0,pointerType:'mouse'}))
}
const closeMenus=()=>doc.activeElement?.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
const openEffort=()=>{
const effort=doc.querySelector(CLAUDE_EFFORT_TRIGGER)
if(!effort)return
closeMenus()
win.requestAnimationFrame(()=>{passEffort=true;press(effort);passEffort=false})
}
const showEffort=(menu,row,keyboard=false)=>{
if(!menu.isConnected)return
closeMore(menu)
const current=[...menu.querySelectorAll("[data-slot='dropdown-menu-sub-trigger']")].find(item=>item.querySelector('.codicon-check'))
if(!current)return openEffort()
const box=current.getBoundingClientRect()
if(current.getAttribute('aria-expanded')!=='true')current.dispatchEvent(new win.PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:box.left+20,clientY:box.top+5}))
menu.dataset.claudeEffortOpen=''
let tries=20
const level=()=>{
const sub=current.getAttribute('aria-controls')&&doc.getElementById(current.getAttribute('aria-controls'))
const wrapper=sub?.parentElement
if(!sub||!wrapper){if(tries-->0)win.requestAnimationFrame(level);return}
if(keyboard&&!sub.contains(doc.activeElement)){
keyboard=false
sub.querySelector("[role^='menuitem'][data-state='checked'], [role^='menuitem'][aria-checked='true']")?.focus({preventScroll:true})
if(!sub.contains(doc.activeElement))sub.querySelector("[role^='menuitem']")?.focus({preventScroll:true})
}
const base=wrapper.getBoundingClientRect(),menuBox=menu.getBoundingClientRect()
const dx=Math.round(claudeBesideLeft(menuBox,sub.offsetWidth,win.innerWidth)-base.left)
const dy=Math.round(Math.max(8-base.top,row.getBoundingClientRect().bottom+5-(base.top+sub.offsetHeight)))
sub.style.translate=dx+'px '+dy+'px'
if(tries-->0)win.requestAnimationFrame(level)
}
win.requestAnimationFrame(level)
}
const align=(menu,model,effort)=>{
const wrapper=menu.parentElement
const end=(effort?.hasAttribute('data-claude-model-paired')?effort:model)?.getBoundingClientRect().right
if(!wrapper||end==null)return
const base=wrapper.getBoundingClientRect()
const dx=Math.round(Math.max(8-base.left,Math.min(end-base.right,win.innerWidth-8-base.right)))
const want=dx?dx+'px 0':''
if(menu.style.translate!==want)menu.style.translate=want
}
const models=menu=>[...menu.querySelectorAll("[role='group'] > [data-slot='dropdown-menu-sub-trigger']")].filter(item=>item.getBoundingClientRect().height>0)
const proxy=(label,real,extra)=>{
const item=doc.createElement('div')
item.setAttribute('role','menuitem')
item.tabIndex=-1
item.dataset.claudeMoreItem=''
const text=doc.createElement('span')
text.textContent=label
item.append(text)
if(extra)item.append(extra)
item.addEventListener('click',event=>{event.stopPropagation();real.click()})
item.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();real.click()}})
return item
}
const moreSource=menu=>{
const groups=[...menu.querySelectorAll("[role='group']")].filter(group=>!group.querySelector(":scope > [data-slot='dropdown-menu-label']"))
const foot=[...menu.children].filter(kid=>kid.getAttribute('role')==='menuitem'&&!kid.matches('[data-claude-effort-row], [data-claude-more-row]'))
return{groups,foot}
}
const moreSignature=menu=>{
const{groups,foot}=moreSource(menu)
return groups.map(group=>[...group.children].map(kid=>kid.textContent.trim()+(kid.querySelector('.codicon-check')?'*':'')+(kid.querySelector('.rotate-90')?'v':'')+(kid.querySelector(":scope > button[aria-pressed='true']")?'f':'')).join(',')).join('|')+'#'+foot.map(kid=>kid.textContent.trim()).join(',')
}
const fadeMore=list=>{
const more=list.scrollHeight-list.clientHeight-list.scrollTop>1
if(more!==list.hasAttribute('data-more-below'))list.toggleAttribute('data-more-below',more)
}
const buildMore=menu=>{
const panel=menu.querySelector('[data-claude-more-panel]')
if(!panel)return
const sig=moreSignature(menu)
if(panel.dataset.sig===sig)return
panel.dataset.sig=sig
const scroll=panel.querySelector('[data-claude-more-list]')?.scrollTop||0
const list=doc.createElement('div')
list.dataset.claudeMoreList=''
list.addEventListener('scroll',()=>fadeMore(list),{passive:true})
const tail=doc.createElement('div')
tail.dataset.claudeMoreFoot=''
panel.replaceChildren(list,tail)
const{groups,foot}=moreSource(menu)
for(const group of groups){
const rows=[...group.children]
const header=rows[0]?.matches("[data-slot='dropdown-menu-sub-trigger']")?null:rows.shift()
if(header){
const label=doc.createElement('div')
label.dataset.claudeMoreLabel=''
const name=doc.createElement('span')
name.textContent=header.querySelector('.truncate')?.textContent.trim()||header.textContent.trim()
const collapsed=!header.querySelector('.rotate-90')
const glyph=doc.createElement('i')
glyph.className='codicon codicon-chevron-'+(collapsed?'right':'down')
glyph.setAttribute('aria-hidden','true')
label.append(name,glyph)
label.toggleAttribute('data-collapsed',collapsed)
label.addEventListener('click',event=>{event.stopPropagation();header.click()})
list.append(label)
}
for(const row of rows){
if(!row.matches("[data-slot='dropdown-menu-sub-trigger']"))continue
const name=(row.querySelector(':scope > span.flex .truncate')||row.querySelector(':scope > span.flex')||row).textContent.trim()
const check=row.querySelector('.codicon-check')?Object.assign(doc.createElement('i'),{className:'codicon codicon-check'}):null
const item=proxy(name,row,check)
const real=row.querySelector(':scope > button[aria-pressed]')
if(real){
const star=doc.createElement('button')
star.type='button'
star.dataset.claudeStar=''
const on=real.getAttribute('aria-pressed')==='true'
star.setAttribute('aria-pressed',String(on))
star.setAttribute('aria-label',skinText(on?'remove-favorite':'add-favorite'))
star.title=star.getAttribute('aria-label')
const glyph=doc.createElement('i')
glyph.className='codicon codicon-'+(on?'star-full':'star-empty')
glyph.setAttribute('aria-hidden','true')
star.append(glyph)
star.addEventListener('pointerdown',event=>event.stopPropagation())
star.addEventListener('click',event=>{event.stopPropagation();event.preventDefault();real.click()})
item.prepend(star)
}
list.append(item)
}
}
if(foot.length){
const rule=doc.createElement('div')
rule.setAttribute('role','separator')
rule.dataset.claudeMoreRule=''
rule.className=menu.querySelector('[data-claude-effort-rule]')?.className||''
tail.append(rule)
for(const item of foot)tail.append(proxy(item.textContent.trim(),item))
}
list.scrollTop=scroll
fadeMore(list)
}
const openMore=(menu,row)=>{
if(!menu.isConnected)return
row.focus()
menu.removeAttribute('data-claude-effort-open')
menu.dataset.claudeMoreOpen=''
buildMore(menu)
positionMore(menu)
}
const positionMore=menu=>{
const panel=menu.querySelector('[data-claude-more-panel]'),row=menu.querySelector('[data-claude-more-row]')
if(!panel||!row)return
const rowBox=row.getBoundingClientRect(),menuBox=menu.getBoundingClientRect()
const maxHeight=Math.round(Math.max(120,Math.min(440,rowBox.bottom+5-8)))+'px'
if(panel.style.maxHeight!==maxHeight)panel.style.maxHeight=maxHeight
const top=Math.round(Math.max(8-menuBox.top,rowBox.bottom+5-menuBox.top-panel.offsetHeight))+'px'
if(panel.style.top!==top)panel.style.top=top
const left=Math.round(claudeBesideLeft(menuBox,panel.offsetWidth,win.innerWidth)-menuBox.left)+'px'
if(panel.style.left!==left)panel.style.left=left
const list=panel.querySelector('[data-claude-more-list]')
if(list)fadeMore(list)
}
const closeMore=menu=>{menu?.removeAttribute('data-claude-more-open')}
const shownRows=(box,selector)=>[...box.querySelectorAll(selector)].filter(item=>item.closest("[role='menu']")===box&&!item.hasAttribute('data-disabled')&&item.getClientRects().length)
const menuRows=menu=>shownRows(menu,"[role^='menuitem']")
const panelRows=panel=>shownRows(panel,'[data-claude-more-item]')
const lost=node=>!node||node===doc.body||Boolean(node.closest?.("[data-claude-model-menu] [data-slot='dropdown-menu-search']"))
const rescue=(menu,fromEffort)=>{
if(!menu.isConnected||!lost(doc.activeElement))return
;(fromEffort&&menu.querySelector('[data-claude-effort-row]')||menu).focus?.({preventScroll:true})
}
const onNav=event=>{
if(!modelMenuShown)return
const menu=doc.querySelector('[data-claude-model-menu]')
if(!menu||event.isComposing||!isClaude())return
const at=doc.activeElement
const fromEffort=Boolean(at?.closest?.('[data-claude-effort-menu]'))
win.requestAnimationFrame(()=>rescue(menu,fromEffort))
if(!['ArrowDown','ArrowUp','ArrowLeft','Home','End'].includes(event.key))return
const panel=menu.querySelector('[data-claude-more-panel]')
const inPanel=Boolean(panel?.contains(at)&&menu.hasAttribute('data-claude-more-open'))
if(!inPanel&&!lost(at)&&at!==menu&&at?.closest?.("[role='menu']")!==menu)return
if(event.key==='ArrowLeft'){
if(!inPanel)return
event.preventDefault()
event.stopPropagation()
closeMore(menu)
menu.querySelector('[data-claude-more-row]')?.focus({preventScroll:true})
return
}
const rows=inPanel?panelRows(panel):menuRows(menu)
if(!rows.length)return
event.preventDefault()
event.stopPropagation()
const index=rows.indexOf(at)
const next=event.key==='Home'?rows[0]:event.key==='End'?rows[rows.length-1]
:index<0?rows[event.key==='ArrowDown'?0:rows.length-1]
:rows[(index+(event.key==='ArrowDown'?1:-1)+rows.length)%rows.length]
if(!inPanel&&!next.matches('[data-claude-more-row]'))closeMore(menu)
next.focus({preventScroll:true})
next.scrollIntoView?.({block:'nearest'})
}
const moreRow=menu=>{
const row=doc.createElement('div')
row.setAttribute('role','menuitem')
row.setAttribute('aria-haspopup','menu')
row.tabIndex=-1
row.dataset.claudeMoreRow=''
const name=doc.createElement('span')
name.textContent='More models'
const glyph=doc.createElement('i')
glyph.className='codicon codicon-chevron-right'
glyph.setAttribute('aria-hidden','true')
row.append(name,glyph)
let hover=0
row.addEventListener('pointerenter',()=>{hover=win.setTimeout(()=>openMore(menu,row),120)})
row.addEventListener('pointerleave',()=>win.clearTimeout(hover))
row.addEventListener('click',()=>openMore(menu,row))
row.addEventListener('keydown',event=>{
if(event.key!=='Enter'&&event.key!=='ArrowRight'&&event.key!==' ')return
event.preventDefault()
openMore(menu,row)
panelRows(panel)[0]?.focus({preventScroll:true})
})
const panel=doc.createElement('div')
panel.setAttribute('role','menu')
panel.setAttribute('aria-label','More models')
panel.dataset.claudeMorePanel=''
menu.addEventListener('pointerover',event=>{
const item=event.target?.closest?.("[role^='menuitem']")
if(item&&!row.contains(item)&&!panel.contains(item))closeMore(menu)
})
return[row,panel]
}
const effortPillText=effort=>effort?.querySelector(':scope > span')?.textContent.trim()||effort?.getAttribute('aria-label')
const effortRow=menu=>{
const row=doc.createElement('div')
row.setAttribute('role','menuitem')
row.tabIndex=-1
row.dataset.claudeEffortRow=''
const name=doc.createElement('span')
name.textContent='Effort'
const value=doc.createElement('span')
value.dataset.claudeEffortValue=''
value.textContent=claudeEffortWord(effortPillText(doc.querySelector(CLAUDE_EFFORT_TRIGGER)))
const glyph=doc.createElement('i')
glyph.className='codicon codicon-chevron-right'
glyph.setAttribute('aria-hidden','true')
row.append(name,value,glyph)
let hover=0
row.addEventListener('pointerenter',()=>{hover=win.setTimeout(()=>showEffort(menu,row),120)})
row.addEventListener('pointerleave',()=>win.clearTimeout(hover))
row.addEventListener('click',()=>showEffort(menu,row))
row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key==='ArrowRight'||event.key===' '){event.preventDefault();showEffort(menu,row,true)}})
const rule=doc.createElement('div')
rule.setAttribute('role','separator')
rule.dataset.claudeEffortRule=''
const foot=[...menu.children].find(kid=>kid.getAttribute('role')==='separator'&&kid.previousElementSibling?.matches('div:has([role=\'group\'])'))
if(foot)rule.className=foot.className
menu.insertBefore(rule,foot||null)
menu.insertBefore(row,foot||null)
const rule2=rule.cloneNode()
delete rule2.dataset.claudeEffortRule
rule2.dataset.claudeMoreRuleTop=''
const[more,panel]=moreRow(menu)
menu.insertBefore(rule2,foot||null)
menu.insertBefore(more,foot||null)
menu.append(panel)
}
const place=()=>{
frame=0
if(disposed)return
const model=doc.querySelector(CLAUDE_MODEL_TRIGGER),effort=doc.querySelector(CLAUDE_EFFORT_TRIGGER)
if(effort){
const word=claudeEffortWord(effortPillText(effort))
if(effort.dataset.claudeEffort!==word)effort.dataset.claudeEffort=word
const paired=model?.nextElementSibling===effort
if(paired!==effort.hasAttribute('data-claude-model-paired'))effort.toggleAttribute('data-claude-model-paired',paired)
}
for(const menu of doc.querySelectorAll("[role='menu'][data-state='open']")){
const by=menu.getAttribute('aria-labelledby')
if(isClaude()&&model&&by===model.id&&!menu.hasAttribute('data-claude-model-menu')){
menu.dataset.claudeModelMenu=''
effortRow(menu)
if(isClaude()&&lost(doc.activeElement))menu.focus?.({preventScroll:true})
}
const docked=doc.querySelector('[data-claude-docked]')
if(docked&&by&&by===docked.id&&menu.parentElement){
const base=menu.parentElement.getBoundingClientRect()
const dx=Math.round(Math.max(8-base.left,Math.min(docked.getBoundingClientRect().left-base.left,win.innerWidth-8-base.right)))
const want=dx?dx+'px 0':''
if(menu.style.translate!==want)menu.style.translate=want
}
if(menu.hasAttribute('data-claude-model-menu')){
models(menu).forEach((item,index)=>{const key=index<9?String(index+1):null;if(item.dataset.claudeModelKey!==(key??undefined)){if(key)item.dataset.claudeModelKey=key;else delete item.dataset.claudeModelKey}})
for(const stale of menu.querySelectorAll('[data-claude-model-key]'))if(!stale.getBoundingClientRect().height)delete stale.dataset.claudeModelKey
align(menu,model,effort)
if(menu.hasAttribute('data-claude-more-open')){buildMore(menu);positionMore(menu)}
if(menu.hasAttribute('data-claude-effort-open')&&!menu.querySelector("[data-slot='dropdown-menu-sub-trigger'][aria-expanded='true']"))menu.removeAttribute('data-claude-effort-open')
}else if(!menu.hasAttribute('data-claude-model-menu')&&!menu.hasAttribute('data-claude-effort-menu')){
const trigger=by&&doc.getElementById(by)
if((effort&&by===effort.id)||trigger?.closest('[data-claude-model-menu]'))menu.dataset.claudeEffortMenu=''
}
}
syncModelMenuShown()
}
let modelMenuShown=false
const syncModelMenuShown=()=>{
const shown=Boolean(doc.querySelector('[data-claude-model-menu]'))
if(shown===modelMenuShown)return
modelMenuShown=shown
if(shown)doc.addEventListener('pointermove',onMove,true)
else doc.removeEventListener('pointermove',onMove,true)
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const onPointer=event=>{
if(passEffort||!isClaude())return
const effort=event.target?.closest?.(CLAUDE_EFFORT_TRIGGER)
if(!effort)return
event.preventDefault()
event.stopPropagation()
if(event.type==='pointerdown'){
const model=doc.querySelector(CLAUDE_MODEL_TRIGGER)
if(model)press(model)
}
}
const onMove=event=>{
if(!event.isTrusted||!isClaude())return
if(event.target?.closest?.("[data-claude-model-menu] [data-slot='dropdown-menu-sub-trigger']"))event.stopPropagation()
}
const onKey=event=>{
if(!modelMenuShown||!/^[1-9]$/.test(event.key))return
const menu=doc.querySelector('[data-claude-model-menu]')
if(!menu||!isClaude()||event.target?.closest?.('input'))return
const item=menu.querySelector("[data-claude-model-key='"+event.key+"']")
if(!item)return
event.preventDefault()
event.stopPropagation()
item.click()
}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-label','data-state']})
for(const type of['pointerdown','mousedown','pointerup','mouseup','click'])doc.addEventListener(type,onPointer,true)
doc.addEventListener('keydown',onKey,true)
doc.addEventListener('keydown',onNav,true)
place()
return()=>{
disposed=true
observer.disconnect()
if(frame)win.cancelAnimationFrame(frame)
for(const type of['pointerdown','mousedown','pointerup','mouseup','click'])doc.removeEventListener(type,onPointer,true)
doc.removeEventListener('keydown',onKey,true)
doc.removeEventListener('keydown',onNav,true)
doc.removeEventListener('pointermove',onMove,true)
for(const el of doc.querySelectorAll('[data-claude-effort-row], [data-claude-effort-rule], [data-claude-more-row], [data-claude-more-rule-top], [data-claude-more-panel]'))el.remove()
for(const el of doc.querySelectorAll('[data-claude-effort]')){delete el.dataset.claudeEffort;el.removeAttribute('data-claude-model-paired')}
}
}
function claudeJsonString(text,key){
const lead=text.startsWith('{"'+key+'": "')?1:text.indexOf('\n  "'+key+'": "')
if(lead<0)return null
const at=lead+(text[lead]==='\n'?3:0)
let i=at+key.length+5,out=''
while(i<text.length){
const c=text[i]
if(c==='"')return out
if(c==='\\'){
const n=text[i+1]
if(n==='u'){out+=String.fromCharCode(parseInt(text.slice(i+2,i+6),16)||63);i+=6;continue}
out+={n:'\n',t:'\t',r:'',b:'\b',f:'\f'}[n]??n
i+=2
continue
}
out+=c
i++
}
return out
}
function claudeToolPayload(text){
if(!text?.startsWith('Arguments:'))return null
const cut=text.indexOf('\n\nResult:\n')
const args=cut<0?text.slice(11):text.slice(11,cut)
const result=cut<0?'':text.slice(cut+10)
const command=claudeJsonString(args,'command'),code=claudeJsonString(args,'code')
const view=command!=null?{label:'Bash',prompt:true,body:command}
:code!=null?{label:'Python',prompt:false,body:code}
:{label:'Input',prompt:false,body:args.trim()}
let output=claudeJsonString(result,'output')??claudeJsonString(result,'stdout')??claudeJsonString(result,'content')
const stderr=claudeJsonString(result,'stderr'),error=claudeJsonString(result,'error')
if(output==null&&result.trim().startsWith('"'))output=claudeJsonString('{"v": '+result.trim(),'v')
if(output==null)output=result.trim()
const exit=/"exit_code":\s*(-?\d+)/.exec(result)?.[1]
view.body=view.body.replace(/^(?:[ \t]*\n)+/,'').replace(/\s+$/,'')
output=[output,stderr,error].filter(Boolean).map(text=>text.replace(/\s+$/,'')).join('\n').replace(/\u001b\[[\d;?]*[A-Za-z]/g,'').replace(/\s+$/,'')
return{...view,output,exit:exit&&exit!=='0'?Number(exit):null,done:cut>=0}
}
function claudeToolPartPayload(part){
if(!['terminal','execute_code'].includes(part?.toolName))return null
const json=value=>{
if(typeof value==='string'){try{value=JSON.parse(value)}catch{return value}}
return JSON.stringify(value??{},null,2)
}
return claudeToolPayload('Arguments:\n'+json(part.args)+(part.result===undefined?'':'\n\nResult:\n'+json(part.result)))
}
const CLAUDE_PY_KEYWORDS=new Set(['and','as','assert','async','await','break','class','continue','def','del','elif','else','except','False','finally','for','from','global','if','import','in','is','lambda','None','nonlocal','not','or','pass','raise','return','True','try','while','with','yield'])
function claudeHighlight(text,shell){
const runs=[]
const push=(kind,part)=>{if(!part)return;const last=runs[runs.length-1];if(last&&last[0]===kind)last[1]+=part;else runs.push([kind,part])}
const re=shell
?/("(?:[^"\\]|\\.)*"?|'[^']*'?)|(#[^\n]*)|(\s+)|(&&|\|\||[|;&<>()]+)|([^\s"'|;&<>()]+)/g
:/("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbfu]{0,2}"(?:[^"\\\n]|\\.)*"?|[rbfu]{0,2}'(?:[^'\\\n]|\\.)*'?)|(#[^\n]*)|(\s+)|(\b\d[\d_.]*\b)|([A-Za-z_]\w*)|([^\sA-Za-z_\d"'#]+)/g
let expectCommand=true,m
while((m=re.exec(text))){
if(shell){
const[,str,com,space,op,word]=m
if(str){push('str',str);expectCommand=false}
else if(com)push('com',com)
else if(space){push('',space);if(space.includes('\n'))expectCommand=true}
else if(op){push('op',op);expectCommand=!/[<>]/.test(op)}
else if(word){
if(expectCommand&&!/=/.test(word)){push('cmd',word);expectCommand=false}
else push(word.startsWith('-')?'flag':'',word)
}
}else{
const[,str,com,space,num,word,other]=m
if(str)push('str',str)
else if(com)push('com',com)
else if(space)push('',space)
else if(num)push('num',num)
else if(word)push(CLAUDE_PY_KEYWORDS.has(word)?'kw':(text[re.lastIndex]==='('?'fn':''),word)
else push('op',other)
}
}
return runs
}
function claudeDiffLineNumbers(diff){
const lines=String(diff||'').split('\n')
const header=line=>line.trim()===''||['diff --git','index ','--- ','+++ ','similarity ','rename ','new file','deleted file'].some(prefix=>line.startsWith(prefix))
||(line.trim().includes('→')&&/^\S.*→\s*\S+$/.test(line.trim())&&!/^[+\-@]/.test(line.trim()))
let start=0
while(start<lines.length&&!lines[start].startsWith('@@')&&header(lines[start]))start++
const body=lines.slice(start)
const kind=line=>line.startsWith('+')&&!line.startsWith('+++')?'add':line.startsWith('-')&&!line.startsWith('---')?'remove':'context'
if(!body.some(line=>/^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@/.test(line))){
let no=0
return body.map(line=>kind(line)==='remove'?' ':++no)
}
const out=[]
let active=false,oldNo=1,newNo=1
for(const line of body){
if(line.startsWith('@@')){
const match=/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line)
active=Boolean(match)
if(!match)continue
if(out.length)out.push('')
oldNo=Number(match[1]);newNo=Number(match[2])
continue
}
if(!active||line.startsWith('\\'))continue
const k=kind(line)
out.push(k==='add'?newNo++:k==='remove'?oldNo++:(oldNo++,newNo++))
}
return out
}
const CLAUDE_STACK_WORDS={
read:['read','a file','# files'],create:['created','a file','# files'],edit:['edited','a file','# files'],
bash:['ran','a command','# commands'],code:['ran','code','code'],grep:['searched','code','code'],
glob:['searched','for files','for files'],web:['searched','the web','the web # times'],fetch:['fetched','a page','# pages'],
task:['ran','an agent','# agents'],todo:['updated','todos','todos'],recall:['recalled','a memory','# memories'],
save:['saved','a memory','# memories'],other:['used','a tool','# tools']
}
const CLAUDE_STACK_FILE=new Set(['read','create','edit'])
function claudeStackRecord(value){
if(typeof value==='string'){try{value=JSON.parse(value)}catch{return{}}}
return value&&typeof value==='object'?value:{}
}
const CLAUDE_STACK_CALL_FACTS=new WeakMap()
function claudeStackCallFacts(call){
let facts=CLAUDE_STACK_CALL_FACTS.get(call)
const stale=!facts||facts.result!==call.result||facts.args!==call.args||facts.metadata!==call.toolResultMetadata
||facts.toolName!==call.toolName||facts.isError!==call.isError
if(stale){
facts={result:call.result,args:call.args,metadata:call.toolResultMetadata,toolName:call.toolName,isError:call.isError}
CLAUDE_STACK_CALL_FACTS.set(call,facts)
}
return facts
}
function claudeStackDiff(call){
const facts=claudeStackCallFacts(call)
facts.diff??=claudeStackDiffOf(call)
return facts.diff
}
function claudeStackDiffOf(call){
for(const record of[claudeStackRecord(call.toolResultMetadata),claudeStackRecord(call.result)]){
for(const key of['inline_diff','diff'])if(typeof record[key]==='string'&&record[key].trim())return record[key].replace(/\u001b\[[0-9;]*m/g,'')
}
return ''
}
function claudeStackArgs(call){
const facts=claudeStackCallFacts(call)
facts.argsRecord??=claudeStackRecord(call.args)
return facts.argsRecord
}
function claudeStackCategory(call){
const facts=claudeStackCallFacts(call)
facts.category??=claudeStackCategoryOf(call)
return facts.category
}
function claudeStackCategoryOf(call){
switch(call.toolName){
case 'terminal':return 'bash'
case 'execute_code':return 'code'
case 'read_file':return 'read'
case 'patch':case 'edit_file':return 'edit'
case 'write_file':return /^-(?!--)/m.test(claudeStackDiff(call))?'edit':'create'
case 'search_files':return claudeStackArgs(call).target==='files'?'glob':'grep'
case 'list_files':return 'glob'
case 'web_search':return 'web'
case 'web_extract':return 'fetch'
case 'delegate_task':return 'task'
case 'todo':case 'todo_list':return 'todo'
case 'session_search_recall':return 'recall'
case 'memory':return 'save'
default:return 'other'
}
}
function claudeToolStackClauses(calls){
const order=[],groups=new Map(),files=new Set()
let unnamed=false
for(const call of calls){
const category=claudeStackCategory(call)
if(!groups.has(category)){groups.set(category,new Map());if(category!=='other')order.push(category)}
const args=claudeStackArgs(call)
const path=CLAUDE_STACK_FILE.has(category)&&typeof args.path==='string'?args.path:''
if(CLAUDE_STACK_FILE.has(category)){if(path)files.add(path);else unnamed=true}
const urls=category==='fetch'&&Array.isArray(args.urls)&&args.urls.length?args.urls:null
for(const key of urls??[path||call.toolCallId||groups.get(category).size])groups.get(category).set(key,claudeToolCallFailed(call))
}
const count=category=>groups.get(category).size
const failures=category=>[...groups.get(category).values()].filter(Boolean).length
const outcome=(clause,failed)=>failed?{...clause,meta:clause.meta+` (${failed} failed)`,failed,isError:failed>=clause.count}:clause
const one=!unnamed&&files.size===1?[...files][0]:''
const fileVerbs=order.filter(category=>CLAUDE_STACK_FILE.has(category))
let clauses=[]
if(groups.has('other'))order.push('other')
for(const category of order){
if(one&&CLAUDE_STACK_FILE.has(category)){
if(category!==fileVerbs[0])continue
const verbs=fileVerbs.map(file=>CLAUDE_STACK_WORDS[file][0])
const verb=verbs.length<3?verbs.join(' and '):verbs.slice(0,-1).join(', ')+', and '+verbs.at(-1)
clauses.push(outcome({verb,meta:one.split(/[\\/]/).pop(),file:one,count:fileVerbs.length},fileVerbs.filter(failures).length))
continue
}
const[verb,single,many]=CLAUDE_STACK_WORDS[category]
const n=count(category)
clauses.push(outcome({verb,meta:n===1?single:many.replace('#',n),count:n},failures(category)))
}
if(clauses.length>=5){
const rest=clauses.slice(3)
const n=rest.reduce((sum,clause)=>sum+clause.count,0)
const failed=rest.reduce((sum,clause)=>sum+(clause.failed??0),0)
clauses=[...clauses.slice(0,3),outcome({verb:'and',meta:`${n} more action${n===1?'':'s'}`,count:n},failed)]
}
if(clauses[0])clauses[0]={...clauses[0],verb:clauses[0].verb.charAt(0).toUpperCase()+clauses[0].verb.slice(1)}
return clauses
}
function claudeToolStackDiffCounts(calls){
let added=0,removed=0
for(const call of calls){
if(!['edit','create'].includes(claudeStackCategory(call))||claudeToolCallFailed(call))continue
for(const line of claudeStackDiff(call).split('\n')){
if(line.startsWith('+')&&!line.startsWith('+++'))added++
else if(line.startsWith('-')&&!line.startsWith('---'))removed++
}
}
return{added,removed}
}
function claudeToolCallFailed(call){
const facts=claudeStackCallFacts(call)
facts.failed??=claudeToolCallFailedOf(call)
return facts.failed
}
function claudeToolCallFailedOf(call){
let result=call.result
if(typeof result==='string'){try{result=JSON.parse(result)}catch{result=null}}
if(!result||typeof result!=='object')result={}
if(typeof result.exit_code==='number'&&result.exit_code!==0)return true
if(result.success===true||result.ok===true)return false
return Boolean(call.isError||result.success===false||result.ok===false||(typeof result.error==='string'&&result.error.trim()))
}
const CLAUDE_STACK_KEEP=new Set(['clarify','image_generate','delegate_task','manage_connections','manage_catalog','set_theme','setup_beat'])
function installClaudeToolStacks({document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
const OPEN_KEY='claude-chat-look.openToolStacks'
let opened
try{opened=new Set(JSON.parse(readSkinStoredText(win,OPEN_KEY)||'[]'))}catch{opened=new Set()}
const saveOpened=()=>writeSkinStoredText(win,OPEN_KEY,JSON.stringify([...opened].slice(-600)))
let frame=0,disposed=false
const isClaude=()=>doc.documentElement.dataset.claudeChatLook==='true'
const HERMES_DISCLOSURE_KEY='hermes.desktop.toolDisclosure.v1'
let hermesRaw=null,hermesOpen=new Set(),revealed=new Set()
const readHermesReveals=()=>{
let raw=null
try{raw=win.localStorage.getItem(HERMES_DISCLOSURE_KEY)}catch{}
if(raw===hermesRaw)return[]
hermesRaw=raw
let states=null
try{states=JSON.parse(raw||'{}')}catch{}
if(!states||typeof states!=='object')states={}
const now=new Set(Object.keys(states).filter(id=>states[id]===true))
const flipped=[...now].filter(id=>!hermesOpen.has(id))
hermesOpen=now
return flipped.map(id=>/^tool-entry:.*?:tool:(.+)$/.exec(id)?.[1]).filter(Boolean)
}
readHermesReveals()
const callsOf=block=>{
const key=Object.keys(block).find(name=>name.startsWith('__reactFiber$'))
let run=null
for(let fiber=key?block[key]:null,depth=0;fiber&&depth<40;fiber=fiber.return,depth++){
const props=fiber.memoizedProps
if(!run&&props?.part?.toolName)return[props.part]
if(!run&&props?.startIndex!=null&&props?.endIndex!=null)run=props
if(run&&typeof props?.value?.message==='function'){
try{return props.value.message().getState().parts.slice(run.startIndex,run.endIndex+1).filter(part=>part.type==='tool-call')}catch{return[]}
}
}
return[]
}
const build=()=>{
const head=doc.createElement('div')
head.dataset.claudeToolStack=''
const button=doc.createElement('button')
button.type='button'
const label=doc.createElement('span')
label.dataset.claudeToolStackLabel=''
const time=doc.createElement('span')
time.dataset.claudeToolStackTime=''
time.hidden=true
const diff=doc.createElement('span')
diff.dataset.claudeToolStackDiff=''
const caret=doc.createElement('i')
caret.setAttribute('aria-hidden','true')
caret.className='codicon codicon-triangle-right'
button.append(label,time,diff,caret)
button.addEventListener('click',event=>{
const file=event.target.closest?.('[data-claude-tool-stack-file]')
if(file&&claudeOpenFileInFiles(doc,win,file.title,toggleLine))return
toggleLine()
})
function toggleLine(){
const ids=head.claudeStackIds||[]
if(ids.some(id=>opened.has(id)))for(const id of ids)opened.delete(id)
else for(const id of ids)opened.add(id)
saveOpened()
if(head.parentElement)placeIn(head.parentElement,plan(head.parentElement))
}
head.append(button)
return head
}
const todoItems=call=>{
for(const source of[claudeStackRecord(call.result),claudeStackArgs(call)]){
const list=Array.isArray(source.todos)?source.todos:Array.isArray(source.items)?source.items:null
if(!list)continue
const items=list.map(item=>{
if(!item||typeof item!=='object')return null
const text=String(item.content||item.text||item.title||item.subject||'').trim()
if(!text)return null
const raw=String(item.status||(item.completed?'completed':'pending')).toLowerCase()
const status=raw==='in_progress'||raw==='in-progress'||raw==='running'?'in_progress'
:raw==='completed'||raw==='done'?'completed'
:raw==='cancelled'||raw==='canceled'?'cancelled'
:'pending'
return{text,status}
}).filter(Boolean)
if(items.length)return items
}
return[]
}
const todoIcon=status=>{
const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg')
svg.setAttribute('viewBox','0 0 16 16')
svg.setAttribute('width','16')
svg.setAttribute('height','16')
svg.setAttribute('fill','none')
svg.setAttribute('stroke','currentColor')
svg.setAttribute('stroke-width','1.5')
svg.setAttribute('stroke-linecap','round')
svg.setAttribute('stroke-linejoin','round')
svg.innerHTML=status==='in_progress'
?'<circle cx="8" cy="8" r="5.5" stroke-opacity="0.25"/><path d="M8 2.5A5.5 5.5 0 0 1 13.5 8"/>'
:status==='completed'
?'<circle cx="8" cy="8" r="5.5"/><path d="M5.75 8.25 7.25 9.75 10.5 6.5"/>'
:status==='cancelled'
?'<circle cx="8" cy="8" r="5.5"/><path d="M6 6l4 4M10 6l-4 4"/>'
:'<circle cx="8" cy="8" r="5.5" stroke-dasharray="2.5 2.5"/>'
return svg
}
const renderTodo=(content,todo)=>{
let card=content.querySelector(':scope > [data-claude-todo-card]')
if(!todo){card?.remove();return}
if(!card){
card=doc.createElement('div')
card.dataset.claudeTodoCard=''
card.setAttribute('role','list')
}
if(card.nextElementSibling!==todo.anchor)todo.anchor.before(card)
const key=JSON.stringify(todo.items)
if(card.claudeTodoKey===key)return
card.claudeTodoKey=key
card.replaceChildren(...todo.items.map(item=>{
const row=doc.createElement('div')
row.dataset.claudeTodoRow=''
row.dataset.status=item.status
row.setAttribute('role','listitem')
const icon=doc.createElement('span')
icon.dataset.claudeTodoIcon=''
icon.setAttribute('aria-hidden','true')
icon.append(todoIcon(item.status))
const text=doc.createElement('span')
text.dataset.claudeTodoText=''
text.textContent=item.text
row.append(icon,text)
return row
}))
}
const LIVE=".shimmer, [data-tool-ticker], .glyph-spinner, [aria-label='Running']"
const unmark=member=>{member.removeAttribute('data-claude-stack');member.removeAttribute('data-claude-stack-first');member.removeAttribute('data-claude-stack-last')}
const liveTitle=block=>{
const summary=block.querySelector('[data-tool-summary] .shimmer')
if(summary)return summary.textContent.trim()
const verb=block.querySelector('.shimmer')
if(verb?.parentElement)return verb.parentElement.textContent.trim()
const button=block.querySelector('button[aria-expanded]')
if(!button)return ''
const title=button.cloneNode(true)
for(const noise of title.querySelectorAll(".glyph-spinner, [role='status'], [aria-hidden='true'], .tabular-nums"))noise.remove()
return title.textContent.trim()
}
const liveSeconds=block=>[...block.querySelectorAll('.tabular-nums')].map(el=>el.textContent.trim()).findLast(text=>/^(\d+s|\d+:\d\d)$/.test(text))||''
const render=(head,calls,liveBlock,last)=>{
const label=head.querySelector('[data-claude-tool-stack-label]')
const blocked=Boolean(liveBlock&&last&&doc.querySelector("[data-slot='tool-approval-card']:not([inert])"))
const liveText=blocked?'Needs your input':liveBlock?liveTitle(liveBlock):''
const clauses=liveText?[]:claudeToolStackClauses(calls)
const counts=liveText?{added:0,removed:0}:claudeToolStackDiffCounts(calls)
const seconds=liveBlock&&!blocked?liveSeconds(liveBlock):''
const time=head.querySelector('[data-claude-tool-stack-time]')
if(time.textContent!==seconds){time.textContent=seconds;time.hidden=!seconds}
const key=JSON.stringify([liveText,clauses,counts])
if(head.claudeStackKey===key)return
head.claudeStackKey=key
head.toggleAttribute('data-live',Boolean(liveBlock))
label.replaceChildren()
if(liveBlock){
const spinner=doc.createElement('span')
spinner.dataset.claudeToolStackSpinner=''
label.append(spinner,liveText)
}
clauses.forEach((clause,index)=>{
const part=doc.createElement('span')
part.dataset.claudeToolStackClause=''
part.toggleAttribute('data-error',Boolean(clause.isError))
const meta=doc.createElement('span')
meta.textContent=clause.meta
if(clause.file){meta.dataset.claudeToolStackFile='';meta.title=clause.file}
part.append(clause.verb+' ',meta,index<clauses.length-1?', ':'')
label.append(part)
})
const diff=head.querySelector('[data-claude-tool-stack-diff]')
diff.replaceChildren()
if(counts.added){const add=doc.createElement('span');add.dataset.add='';add.textContent='+'+counts.added;diff.append(add)}
if(counts.removed){const del=doc.createElement('span');del.dataset.del='';del.textContent='−'+counts.removed;diff.append(del)}
diff.hidden=!counts.added&&!counts.removed
}
const plan=content=>{
if(!content?.isConnected||!isClaude())return{runs:[],todo:null}
const runs=[]
let blocks=[],todo=null
for(const child of content.children){
if(child.hasAttribute('data-claude-tool-stack')||child.hasAttribute('data-claude-todo-card'))continue
const tool=child.matches('[data-tool-group], [data-tool-row]')
const calls=tool?callsOf(child):[]
for(const call of calls){
if(claudeStackCategory(call)!=='todo')continue
const items=todoItems(call)
if(items.length)todo={anchor:child,items}
}
if(tool&&(!child.textContent.trim()||(calls.length&&calls.every(call=>claudeStackCategory(call)==='todo'))))continue
if(calls.length&&!calls.some(call=>CLAUDE_STACK_KEEP.has(call.toolName))){child.claudeStackCalls=calls;blocks.push(child);continue}
if(!blocks.length||!child.checkVisibility())continue
runs.push(blocks)
blocks=[]
}
runs.push(blocks)
return{runs,todo}
}
const placeIn=(content,{runs,todo})=>{
if(!content?.isConnected)return
const kept=new Set()
const gather=members=>{
if(!members.length)return
const calls=members.flatMap(member=>member.claudeStackCalls)
const ids=calls.map(call=>call.toolCallId).filter(Boolean)
if(!ids.length)return
let head=members[0].previousElementSibling
if(!head?.hasAttribute('data-claude-tool-stack')){head=build();members[0].before(head)}
let open=ids.some(id=>opened.has(id))
if(!open&&ids.some(id=>revealed.has(id))){
for(const id of ids)opened.add(id)
saveOpened()
open=true
}
head.dataset.claudeToolStack=ids[0]
head.claudeStackIds=ids
const live=members.findLast(member=>member.querySelector(localizedLabels(LIVE)))
render(head,calls,live,live===members.at(-1))
if(head.firstElementChild.getAttribute('aria-expanded')!==String(open))head.firstElementChild.setAttribute('aria-expanded',String(open))
kept.add(head)
members.forEach((member,index)=>{
if(member.dataset.claudeStack!==(open?'open':'closed'))member.dataset.claudeStack=open?'open':'closed'
member.toggleAttribute('data-claude-stack-first',index===0)
member.toggleAttribute('data-claude-stack-last',index===members.length-1)
if(!open)member.claudeStackUnfolded=false
const fold=open&&!member.claudeStackUnfolded&&member.querySelector(":scope > [data-tool-summary] button[aria-expanded='false']")
if(fold){member.claudeStackUnfolded=true;fold.click()}
kept.add(member)
})
}
for(const run of runs)gather(run)
for(const head of content.querySelectorAll(':scope > [data-claude-tool-stack]'))if(!kept.has(head))head.remove()
for(const member of content.querySelectorAll(':scope > [data-claude-stack]'))if(!kept.has(member))unmark(member)
renderTodo(content,todo)
}
const CONTENT="[data-slot='aui_assistant-message-content']"
const WATCHED=CONTENT+", [data-slot='tool-approval-card']"
const dirty=new Set()
let everything=true
const place=()=>{
frame=0
if(disposed)return
revealed=new Set(readHermesReveals())
if(revealed.size)everything=true
const contents=everything?doc.querySelectorAll(CONTENT):[...dirty]
if(everything&&!isClaude()){
for(const head of doc.querySelectorAll('[data-claude-tool-stack], [data-claude-todo-card]'))head.remove()
for(const member of doc.querySelectorAll('[data-claude-stack]'))unmark(member)
}
everything=false
dirty.clear()
const plans=[...contents].map(content=>[content,plan(content)])
for(const[content,planned]of plans)placeIn(content,planned)
revealed.clear()
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const onReveal=event=>{if(event.target?.closest?.('[data-approval-activity]'))schedule()}
doc.addEventListener('click',onReveal)
const IGNORED=".xterm, [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea, [data-claude-tool-stack], [data-claude-todo-card]"
const observer=new win.MutationObserver(records=>{
let changed=false
for(const record of records){
const node=record.target.nodeType===1?record.target:record.target.parentElement
if(!node||node.closest(IGNORED))continue
const content=node.closest(CONTENT)
if(content)dirty.add(content)
else if([...record.addedNodes,...record.removedNodes].some(added=>added.nodeType===1&&(added.matches(WATCHED)||added.querySelector(WATCHED))))everything=true
else continue
changed=true
}
if(changed)schedule()
})
observer.observe(doc.body,{childList:true,subtree:true,characterData:true})
const themeObserver=new win.MutationObserver(()=>{everything=true;schedule()})
themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['data-claude-chat-look']})
place()
return()=>{
disposed=true
observer.disconnect()
themeObserver.disconnect()
doc.removeEventListener('click',onReveal)
if(frame)win.cancelAnimationFrame(frame)
for(const head of doc.querySelectorAll('[data-claude-tool-stack], [data-claude-todo-card]'))head.remove()
for(const member of doc.querySelectorAll('[data-claude-stack]'))unmark(member)
}
}
function installClaudeToolPayload({document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
let frame=0,disposed=false
const isClaude=()=>doc.documentElement.dataset.claudeChatLook==='true'
const render=data=>{
const view=doc.createElement('div')
view.dataset.claudePayload=''
view.setAttribute('aria-label',data.label)
const well=doc.createElement('div')
well.dataset.claudePayloadWell=''
const copy=doc.createElement('button')
copy.type='button'
copy.dataset.claudePayloadCopy=''
copy.setAttribute('aria-label','Copy')
copy.innerHTML='<i aria-hidden="true" class="codicon codicon-copy"></i>'
copy.addEventListener('click',event=>{
event.stopPropagation()
win.navigator?.clipboard?.writeText((data.prompt?'$ ':'')+data.body+(data.output?'\n\n'+data.output:'')).then(()=>{
copy.querySelector('i').className='codicon codicon-check'
copy.setAttribute('aria-label','Copied')
win.setTimeout(()=>{copy.querySelector('i').className='codicon codicon-copy';copy.setAttribute('aria-label','Copy')},1200)
},()=>{})
})
const code=doc.createElement('pre')
code.dataset.claudePayloadCode=''
if(data.prompt){
const mark=doc.createElement('span')
mark.dataset.claudePayloadPrompt=''
mark.textContent='$ '
code.append(mark)
}
for(const[kind,part]of claudeHighlight(data.body,data.prompt)){
if(!kind){code.append(part);continue}
const run=doc.createElement('span')
run.dataset.t=kind
run.textContent=part
code.append(run)
}
well.append(code,copy)
view.append(well)
if(data.exit!=null){
const exit=doc.createElement('div')
exit.dataset.claudePayloadExit=''
exit.toggleAttribute('data-failed',String(data.exit)!=='0')
exit.textContent='Exit code '+data.exit
view.append(exit)
}
if(data.output){
const out=doc.createElement('pre')
out.dataset.claudePayloadOut=''
out.textContent=data.output
view.append(out)
}else if(data.done){
const empty=doc.createElement('div')
empty.dataset.claudePayloadEmpty=''
empty.textContent='No output'
view.append(empty)
}
return view
}
const FOLDED_KEY='claude-chat-look.foldedFileEdits'
const store=key=>{try{return JSON.parse(win.localStorage.getItem(key)||'null')}catch{return null}}
let savedFolded=null
try{savedFolded=JSON.parse(readSkinStoredText(win,FOLDED_KEY)||'null')}catch{savedFolded=null}
const folded=new Set(Array.isArray(savedFolded)?savedFolded:[])
const partOf=row=>{
const key=Object.keys(row).find(name=>name.startsWith('__reactFiber$'))
for(let fiber=key?row[key]:null,depth=0;fiber&&depth<6;fiber=fiber.return,depth++)if(fiber.memoizedProps?.part)return fiber.memoizedProps.part
return null
}
const foldOnce=row=>{
const id=partOf(row)?.toolCallId
if(!id||folded.has(id))return
folded.add(id)
writeSkinStoredText(win,FOLDED_KEY,JSON.stringify([...folded].slice(-500)))
const toggled=Object.keys(store('hermes.desktop.toolDisclosure.v1')||{}).some(name=>name.startsWith('tool-entry:')&&name.endsWith(':tool:'+id))
if(!toggled)row.firstElementChild?.querySelector('button[aria-expanded]')?.click()
}
const payloadToggle=row=>{
const structural=row.children[1]?.querySelector(":scope > :not([data-slot='file-diff-panel']) > button[aria-expanded]")
if(structural)return structural
const header=row.querySelector('button[aria-expanded]')
return[...row.querySelectorAll('button[aria-expanded]')].find(button=>button!==header&&/payload/i.test(button.textContent))??null
}
const ROW='[data-tool-row]'
const dirtyRows=new Set()
let everyRow=true
const place=()=>{
frame=0
if(disposed)return
const scanEveryRow=everyRow
const scannedRows=[...dirtyRows]
everyRow=false
dirtyRows.clear()
const withinRows=selector=>{
if(scanEveryRow)return[...doc.querySelectorAll(selector)]
const found=new Set()
for(const row of scannedRows){
if(!row.isConnected)continue
if(row.matches(selector))found.add(row)
for(const node of row.querySelectorAll(selector))found.add(node)
}
return[...found]
}
const claude=isClaude()
for(const row of withinRows('[data-claude-payload-opened]:not([data-tool-open])'))row.removeAttribute('data-claude-payload-opened')
if(!claude)for(const el of withinRows('[data-claude-payload-skip]'))el.removeAttribute('data-claude-payload-skip')
if(claude)for(const row of withinRows('[data-tool-row][data-tool-open]')){
const toggle=payloadToggle(row)
if(row.hasAttribute('data-file-edit')){toggle?.parentElement?.setAttribute('data-claude-payload-skip','');foldOnce(row);continue}
if(toggle&&toggle.getAttribute('aria-expanded')==='false'&&!row.hasAttribute('data-claude-payload-opened')){
row.setAttribute('data-claude-payload-opened','')
toggle.click()
}
}
for(const host of withinRows("[data-claude-payload-host='product']")){
const row=host.closest('[data-tool-row]')
if(claude&&row?.hasAttribute('data-tool-open')&&row.children[1]===host)continue
host.querySelector(':scope > [data-claude-payload]')?.remove()
host.removeAttribute('data-claude-payload-host')
}
if(claude)for(const row of withinRows('[data-tool-row][data-tool-open]:not([data-file-edit])')){
const host=row.children[1]
if(!host||payloadToggle(row))continue
const part=partOf(row),from=[part?.toolName,part?.args,part?.result]
const existing=host.querySelector(':scope > [data-claude-payload]')
if(existing?.claudeFrom?.every((value,index)=>value===from[index]))continue
const data=claudeToolPartPayload(part)
if(!data)continue
const key=JSON.stringify(data)
if(existing?.claudeKey===key){existing.claudeFrom=from;continue}
const view=render(data)
view.claudeKey=key
view.claudeFrom=from
if(existing)existing.replaceWith(view)
else host.append(view)
host.setAttribute('data-claude-payload-host','product')
}
for(const panel of withinRows("[data-tool-row][data-file-edit] [data-slot='file-diff-panel']")){
const rows=panel.querySelectorAll("span[class*='border-l-2']")
if(!claude||!rows.length){if(panel.hasAttribute('data-claude-diff-numbered')){panel.removeAttribute('data-claude-diff-numbered');for(const row of rows)row.removeAttribute('data-claude-ln')}continue}
if(panel.hasAttribute('data-claude-diff-numbered')&&[...rows].every(row=>row.hasAttribute('data-claude-ln')))continue
const key=Object.keys(panel).find(name=>name.startsWith('__reactFiber$'))
let diff=null
for(let fiber=key?panel[key]:null,depth=0;fiber&&depth<8&&diff==null;fiber=fiber.return,depth++)if(typeof fiber.memoizedProps?.diff==='string')diff=fiber.memoizedProps.diff
const numbers=diff==null?[]:claudeDiffLineNumbers(diff)
if(numbers.length!==rows.length)continue
rows.forEach((row,index)=>row.setAttribute('data-claude-ln',String(numbers[index])))
panel.setAttribute('data-claude-diff-numbered','')
panel.style.setProperty('--cs-ln-width',Math.max(2,String(Math.max(0,...numbers.filter(Number))).length)+'ch')
}
for(const pre of withinRows('[data-tool-row][data-tool-open]:not([data-file-edit]) pre:not([data-claude-payload-code], [data-claude-payload-out])')){
const host=pre.parentElement
if(host.dataset.claudePayloadHost==='product')continue
const text=pre.textContent
const existing=host.querySelector(':scope > [data-claude-payload]')
if(!claude||!text.startsWith('Arguments:')){existing?.remove();host.removeAttribute('data-claude-payload-host');continue}
if(existing&&existing.dataset.len===String(text.length))continue
const data=claudeToolPayload(text)
if(!data)continue
const view=render(data)
view.dataset.len=String(text.length)
if(existing)existing.replaceWith(view)
else pre.after(view)
host.setAttribute('data-claude-payload-host','')
host.closest('[data-tool-row]')?.children[1]?.querySelector(":scope > button[class*='absolute']")?.setAttribute('data-claude-payload-skip','')
}
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const IGNORED_REGIONS=".xterm, [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea"
const isOwnView=node=>node.nodeType===1&&node.matches('[data-claude-payload]')
const bringsOrTakesRow=changedNodes=>changedNodes.some(node=>node.nodeType===1&&(node.matches(ROW)||node.querySelector(ROW)))
const markRowAndOuterRows=row=>{
for(let current=row;current;current=current.parentElement?.closest(ROW))dirtyRows.add(current)
}
const collectChangedRows=records=>{
let changed=false
for(const record of records){
const node=record.target.nodeType===1?record.target:record.target.parentElement
if(!node||node.closest(IGNORED_REGIONS))continue
const changedNodes=[...record.addedNodes,...record.removedNodes]
if(changedNodes.length&&changedNodes.every(isOwnView))continue
const row=node.closest(ROW)
if(bringsOrTakesRow(changedNodes))everyRow=true
else if(row)markRowAndOuterRows(row)
else continue
changed=true
}
return changed
}
const observer=new win.MutationObserver(records=>{if(collectChangedRows(records))schedule()})
observer.observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-tool-open']})
const themeObserver=new win.MutationObserver(()=>{everyRow=true;schedule()})
themeObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['data-hermes-theme','data-claude-chat-look']})
place()
return()=>{
disposed=true
observer.disconnect()
themeObserver.disconnect()
if(frame)win.cancelAnimationFrame(frame)
for(const el of doc.querySelectorAll('[data-claude-payload]'))el.remove()
for(const el of doc.querySelectorAll('[data-claude-payload-host]'))el.removeAttribute('data-claude-payload-host')
for(const el of doc.querySelectorAll('[data-claude-payload-skip]'))el.removeAttribute('data-claude-payload-skip')
for(const el of doc.querySelectorAll('[data-claude-ln]'))el.removeAttribute('data-claude-ln')
for(const el of doc.querySelectorAll('[data-claude-diff-numbered]')){el.removeAttribute('data-claude-diff-numbered');el.style.removeProperty('--cs-ln-width')}
}
}
const CLAUDE_CONTEXT_ITEM="[data-slot='statusbar'] button[data-slot='dropdown-menu-trigger']"
function claudeContextPercent(text){
if(!/\/\s*[\d.]+\s*[kKmMbB]/.test(text||''))return null
const m=/(\d+(?:\.\d+)?)\s*%/.exec(text)
return m?Math.max(0,Math.min(100,Number(m[1]))):null
}
function claudeFocusedUsage(api){
try{
const usage=api?.state?.focusedUsage?.get?.()
return usage&&typeof usage.context_percent==='number'?usage:null
}catch{return null}
}
function claudeContextReading(current,breakdown,modelWindow){
const reading=breakdown?.context_max>0?breakdown:current||{}
const usage={...current,context_estimated:reading.context_estimated,context_max:reading.context_max,context_percent:reading.context_percent,context_used:reading.context_used}
const categories=breakdown?.categories||[]
if(!(breakdown?.context_max>0)&&categories.length&&modelWindow>0){
const measured=categories.reduce((sum,category)=>sum+(category.tokens||0),0)
Object.assign(usage,{context_estimated:true,context_max:modelWindow,context_used:measured,context_percent:measured / modelWindow*100})
}
return usage
}
function claudeTokens(n){
const num=Number(n)||0
const scaled=(value,unit)=>value.toFixed(1).replace(/\.0$/,'')+unit
return num>=999950?scaled(num / 1e6,'M'):num>=999.5?scaled(num / 1e3,'k'):String(Math.max(0,Math.round(num)))
}
function claudeUsageExtras(api){
let usage=null
try{usage=api?.state?.focusedUsage?.get?.()||null}catch{usage=null}
if(!usage)return[]
const rows=[]
if(usage.avg_tps>0)rows.push(['Speed',Math.round(usage.avg_tps)+' t/s'+(usage.avg_latency_s>0?' · '+usage.avg_latency_s.toFixed(1)+' s per call':'')])
if(typeof usage.cache_hit_pct==='number'){
const read=usage.prompt>0?Math.round(usage.cache_hit_pct / 100*usage.prompt):0
rows.push(['Cache',Math.round(usage.cache_hit_pct)+'% hit'+(read?' · ~'+claudeTokens(read)+' cached':'')])
}
return rows
}
function claudeUsageRows(doc,rows){
return rows.map(([name,value])=>{
const row=doc.createElement('div')
row.dataset.claudeUsageRow=''
const a=doc.createElement('span'),b=doc.createElement('span')
a.textContent=name
b.textContent=value
row.append(a,b)
return row
})
}
const CLAUDE_VOICE_TIPS={
'Voice dictation':['voice-dictation','voice-dictation-hint'],
'Stop dictation':['voice-stop-dictation','voice-stop-hint'],
'Start voice conversation':['voice-start',null],
'Voice chat engine':['voice-engine','voice-engine-hint']
}
function installClaudeVoiceTips({document:doc=globalThis.document,window:win=globalThis.window}={}){
const selector=Object.keys(CLAUDE_VOICE_TIPS).map(label=>"[data-slot='composer-root'] button[aria-label='"+label+"']").join(', ')+", [data-slot='composer-root'] button[data-claude-context-ring]"
let tip=null,current=null,timer=0,frame=0
const hide=()=>{
win.clearTimeout(timer)
if(frame)win.cancelAnimationFrame(frame)
frame=0
current=null
if(tip)tip.hidden=true
doc.querySelectorAll('[data-claude-tip-replaced]').forEach(node=>node.removeAttribute('data-claude-tip-replaced'))
}
const muffle=()=>{
frame=0
if(!current?.isConnected)return hide()
const id=current.getAttribute('aria-describedby')
const native=id&&doc.getElementById(id)
if(native&&!native.hasAttribute('data-claude-tip-replaced'))native.setAttribute('data-claude-tip-replaced','')
place(current)
frame=win.requestAnimationFrame(muffle)
}
const show=button=>{
if(!button.isConnected||button.disabled)return
const[titleKey,subKey]=button.hasAttribute('data-claude-context-ring')?['context-window',null]:CLAUDE_VOICE_TIPS[englishHermesLabel(button.getAttribute('aria-label'))]||[]
if(!titleKey)return
const title=skinText(titleKey)
let sub=subKey?skinText(subKey):null
if(titleKey==='context-window')sub=button.dataset.claudeTip||skinText('context-used',0)
if(!sub){
const id=button.getAttribute('aria-describedby')
const engine=(id&&doc.getElementById(id)?.textContent.split('—')[1]?.trim())||''
sub=engine?skinText('voice-talk-engine',engine):skinText('voice-talk')
}
if(!tip){
tip=doc.createElement('div')
tip.setAttribute('data-claude-voice-tip','')
tip.setAttribute('role','tooltip')
tip.append(doc.createElement('strong'),doc.createElement('span'))
doc.body.append(tip)
}
tip.firstChild.textContent=title
tip.lastChild.textContent=sub
tip.hidden=false
place(button)
}
const place=button=>{
if(!tip||tip.hidden)return
const box=button.getBoundingClientRect()
let top=box.top
const fanned=button.closest("[data-slot='fan-menu-anchor']")?doc.querySelectorAll("[data-slot='fan-menu'][data-state='open'] button")
:button.matches(localizedLabels("[aria-label='Start voice conversation']"))?doc.querySelectorAll("[role='menu'][aria-labelledby='"+(button.closest('[data-claude-has~=child-start-voice]')?.querySelector(localizedLabels("button[aria-label='Voice chat engine']"))?.id||'-')+"']"):[]
for(const node of fanned){
const rect=node.getBoundingClientRect()
if(rect.height>0&&rect.top<top&&node.checkVisibility({opacityProperty:true,visibilityProperty:true}))top=rect.top
}
const width=tip.offsetWidth,height=tip.offsetHeight
const left=Math.round(Math.max(8,Math.min(win.innerWidth-width-8,box.left+box.width / 2-width / 2)))+'px'
const y=Math.round(Math.max(8,top-height-8))+'px'
if(tip.style.left!==left)tip.style.left=left
if(tip.style.top!==y)tip.style.top=y
}
const onOver=event=>{
if(doc.documentElement.dataset.claudeChatLook!=='true'){if(current)hide();return}
const button=event.target?.closest?.(localizedLabels(selector))
if(!button){if(current&&!current.contains(event.target))hide();return}
if(button===current)return
hide()
current=button
frame=win.requestAnimationFrame(muffle)
timer=win.setTimeout(()=>{if(current===button)show(button)},button.hasAttribute('data-claude-context-ring')?500:350)
}
const onAway=event=>{if(event.isTrusted&&current&&(event.type!=='pointerout'||!current.contains(event.relatedTarget)))hide()}
doc.addEventListener('pointerover',onOver,true)
doc.addEventListener('pointerout',onAway,true)
doc.addEventListener('pointerdown',onAway,true)
win.addEventListener('blur',hide)
const stopLanguage=onSkinLanguageChange(win,hide)
return()=>{
hide()
tip?.remove()
stopLanguage()
doc.removeEventListener('pointerover',onOver,true)
doc.removeEventListener('pointerout',onAway,true)
doc.removeEventListener('pointerdown',onAway,true)
win.removeEventListener('blur',hide)
}
}
const CLAUDE_HEADER_TIP_KEYS={terminal:['view.showTerminal','ctrl+`'],diff:['view.toggleReview','mod+g'],globe:['view.showBrowser','mod+shift+l'],folder:['view.toggleRightSidebar',null],'history-back':[null,'alt+left','mod+['],'history-forward':[null,'alt+right','mod+]']}
function claudeKeybind(win,action,fallback){
const mac=/Mac/i.test(win.navigator?.platform||'')
let own=null
try{own=JSON.parse(win.localStorage.getItem('hermes.desktop.keybinds')||'{}')[action]}catch{own=null}
const value=Array.isArray(own)?own[0]:typeof own==='string'?own:fallback
if(!value)return[]
return value.split('+').map(part=>part==='mod'?(mac?'⌘':'Ctrl'):part==='shift'?(mac?'⇧':'Shift'):part==='alt'?(mac?'⌥':'Alt'):part==='ctrl'?(mac?'⌃':'Ctrl'):part==='left'?'←':part==='right'?'→':part.length===1?part.toUpperCase():part)
}
function installClaudeHeaderTips({document:doc=globalThis.document,window:win=globalThis.window}={}){
const selector="[data-claude-pane-tool], [data-claude-terminal-header] button[aria-label], button[data-claude-terminal-header][aria-label], [data-claude-backend-dock], [data-zone-tabstrip='grp-sessions'] [role='tab'], [data-claude-sidebar-history] > button, [data-claude-title-chevron], [data-claude-title-rename]"
let tip=null,current=null,stashed=null,timer=0,lastShown=-Infinity
const combo=button=>{
const tool=button.getAttribute('data-claude-pane-tool')||(button.dataset.claudeHistory?'history-'+button.dataset.claudeHistory:null)
const[action,fallback,macFallback]=CLAUDE_HEADER_TIP_KEYS[tool]||[]
const keys=macFallback&&/Mac/i.test(win.navigator?.platform||'')?macFallback:fallback
return action||keys?claudeKeybind(win,action,keys):[]
}
const tipText=button=>{
if(button.hasAttribute('data-claude-title-rename'))return button.scrollWidth>button.clientWidth?button.textContent.trim():'Rename'
return button.getAttribute('data-claude-tip')||button.getAttribute('aria-label')||stashed||button.textContent.trim()
}
const restore=()=>{
if(current&&stashed!==null&&!current.hasAttribute('title'))current.setAttribute('title',stashed)
stashed=null
}
const tipId='claude-header-tip'
const hide=()=>{
win.clearTimeout(timer)
restore()
if(current?.getAttribute('aria-describedby')===tipId)current.removeAttribute('aria-describedby')
current=null
if(tip&&!tip.hidden){tip.hidden=true;lastShown=win.performance.now()}
}
const show=button=>{
if(!button.isConnected||button.getAttribute('aria-expanded')==='true')return
const label=tipText(button)
if(!label)return
if(!tip){
tip=doc.createElement('div')
tip.id=tipId
tip.setAttribute('data-claude-header-tip','')
tip.setAttribute('role','tooltip')
doc.body.append(tip)
}
if(!button.hasAttribute('aria-describedby'))button.setAttribute('aria-describedby',tipId)
tip.toggleAttribute('data-claude-tip-wrap',button.hasAttribute('data-claude-title-rename')||button.hasAttribute('data-claude-title-chevron'))
tip.replaceChildren(doc.createTextNode(label))
const note=button.getAttribute('data-claude-tip-note')
if(note){
const quiet=doc.createElement('span')
quiet.textContent=note
tip.append(quiet)
}
for(const key of combo(button)){
const chip=doc.createElement('kbd')
chip.textContent=key
tip.append(chip)
}
tip.hidden=false
const box=button.getBoundingClientRect()
const width=tip.offsetWidth,height=tip.offsetHeight
const below=box.bottom+height+8<win.innerHeight
tip.style.left=Math.round(Math.max(8,Math.min(win.innerWidth-width-8,box.left+box.width / 2-width / 2)))+'px'
tip.style.top=Math.round(below?box.bottom+4:box.top-height-4)+'px'
}
const onOver=event=>{
if(doc.documentElement.dataset.claudeChatLook!=='true'){if(current)hide();return}
const button=event.target?.closest?.(selector)
if(!button){if(current&&!current.contains(event.target))hide();return}
begin(button)
}
const begin=button=>{
if(button===current)return
hide()
current=button
if(button.hasAttribute('title')){stashed=button.getAttribute('title');button.removeAttribute('title')}
if(win.performance.now()-lastShown<400)return show(button)
timer=win.setTimeout(()=>{if(current===button)show(button)},300)
}
const onAway=event=>{if(current&&(event.type!=='pointerout'||!current.contains(event.relatedTarget)))hide()}
const onFocusIn=event=>{
if(doc.documentElement.dataset.claudeChatLook!=='true')return
const button=event.target?.closest?.(selector)
if(button&&event.target.matches(':focus-visible'))begin(button)
}
const onFocusOut=event=>{if(current&&current.contains(event.target)&&!current.contains(event.relatedTarget))hide()}
const onKeyDown=event=>{if(event.key==='Escape'&&current)hide()}
doc.addEventListener('pointerover',onOver,true)
doc.addEventListener('pointerout',onAway,true)
doc.addEventListener('pointerdown',onAway,true)
doc.addEventListener('focusin',onFocusIn,true)
doc.addEventListener('focusout',onFocusOut,true)
doc.addEventListener('keydown',onKeyDown,true)
win.addEventListener('blur',hide)
return()=>{
hide()
tip?.remove()
doc.removeEventListener('pointerover',onOver,true)
doc.removeEventListener('pointerout',onAway,true)
doc.removeEventListener('pointerdown',onAway,true)
doc.removeEventListener('focusin',onFocusIn,true)
doc.removeEventListener('focusout',onFocusOut,true)
doc.removeEventListener('keydown',onKeyDown,true)
win.removeEventListener('blur',hide)
}
}
function installClaudeSidebarHistory({document:doc=globalThis.document,window:win=globalThis.window}={}){
let group=null,frame=0,disposed=false
const nav=win.navigation
const arrow=dir=>{
const element=doc.createElement('button')
element.type='button'
element.dataset.claudeHistory=dir
const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg')
svg.setAttribute('viewBox','0 0 16 16')
svg.setAttribute('fill','none')
svg.setAttribute('stroke','currentColor')
svg.setAttribute('stroke-width','1.4')
svg.setAttribute('stroke-linecap','round')
svg.setAttribute('stroke-linejoin','round')
svg.setAttribute('aria-hidden','true')
const path=doc.createElementNS('http://www.w3.org/2000/svg','path')
path.setAttribute('d',dir==='back'?'M10 3.5 5.5 8 10 12.5':'M6 3.5 10.5 8 6 12.5')
svg.append(path)
element.append(svg)
element.addEventListener('pointerdown',event=>event.stopPropagation())
element.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(dir==='back')win.history.back();else win.history.forward();schedule()})
return element
}
const place=()=>{
frame=0
if(disposed)return
const strip=doc.querySelector("[data-zone-tabstrip='grp-sessions']")||doc.querySelector(":is([data-narrow-overlay='sessions'], [data-narrow-overlay]:has([data-narrow-overlay-tab='sessions'])) > :has(> [role='tablist'] > [data-narrow-overlay-tab])")
if(!strip)return
if(!group){
group=doc.createElement('span')
group.dataset.claudeSidebarHistory=''
group.append(arrow('back'),arrow('forward'))
}
if(group.parentElement!==strip)strip.append(group)
const[back,forward]=group.children
const canBack=nav?Boolean(nav.canGoBack):true,canForward=nav?Boolean(nav.canGoForward):true
if(back.disabled===canBack)back.disabled=!canBack
if(forward.disabled===canForward)forward.disabled=!canForward
setAttributeIfChanged(back,'aria-label',skinText('Back'))
setAttributeIfChanged(forward,'aria-label',skinText('Forward'))
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule)
const stopLanguage=onSkinLanguageChange(win,schedule)
const userBound=chord=>{
try{return Object.values(JSON.parse(win.localStorage.getItem('hermes.desktop.keybinds')||'{}')).some(value=>(Array.isArray(value)?value:[value]).includes(chord))}catch{return false}
}
const onKey=event=>{
if(event.defaultPrevented||event.repeat||doc.documentElement.getAttribute('data-claude-chat-look')!=='true')return
const mac=/Mac/i.test(win.navigator?.platform||'')
const dir=mac
?(event.metaKey&&!event.altKey&&!event.ctrlKey&&!event.shiftKey?{'[':'back',']':'forward'}[event.key]:null)
:(event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey?{ArrowLeft:'back',ArrowRight:'forward'}[event.key]:null)
if(!dir)return
if(event.target?.closest?.("input, textarea, select, [contenteditable='true'], [contenteditable=''], .cm-editor, .xterm"))return
if(userBound(mac?(dir==='back'?'mod+[':'mod+]'):(dir==='back'?'alt+left':'alt+right')))return
const button=group?.querySelector(`[data-claude-history='${dir}']`)
if(!button?.isConnected||button.disabled)return
event.preventDefault()
event.stopPropagation()
button.click()
}
win.addEventListener('keydown',onKey,true)
nav?.addEventListener?.('currententrychange',schedule)
win.addEventListener('popstate',schedule)
place()
return()=>{
disposed=true
observer.disconnect()
if(frame)win.cancelAnimationFrame(frame)
win.removeEventListener('keydown',onKey,true)
nav?.removeEventListener?.('currententrychange',schedule)
win.removeEventListener('popstate',schedule)
stopLanguage()
group?.remove()
}
}
function installClaudeSidebarPeek({document:doc=globalThis.document,window:win=globalThis.window}={}){
const EDGE=8,LEAVE_MS=180
const root=doc.documentElement
let frame=0,disposed=false,peeking=false,peekSince=0,ours=false,overToggle=false,openTimer=0,closeTimer=0,leaveTimer=0,edgeTimer=0,toggle=null,shell=null,hoverZone=null
const zone=()=>doc.querySelector("[data-tree-group='grp-sessions']")
const railed=()=>/(^|\s)1\.75rem$/.test((shell?.style.flexBasis||'').trim())
const hidden=()=>shell?.style.display==='none'
const folded=()=>railed()||hidden()
const findToggle=()=>doc.querySelector("[data-titlebar-cluster] button:has(i[class~='codicon-layout-sidebar-left'])")
const press=()=>{ours=true;try{toggle?.click()}finally{ours=false}}
const remeasure=()=>win.dispatchEvent(new win.CustomEvent('hermes:titlebar-chrome-changed'))
const isClaude=()=>root.dataset.claudeChatLook==='true'
const setPeek=on=>{
peeking=on
peekSince=on?Date.now():0
if(!on)cancelLeave()
if(root.hasAttribute('data-claude-sidebar-peek')!==on)root.toggleAttribute('data-claude-sidebar-peek',on)
if(on){doc.addEventListener('pointermove',onMove,true);root.addEventListener('pointerleave',onWindowLeave)}
else{doc.removeEventListener('pointermove',onMove,true);root.removeEventListener('pointerleave',onWindowLeave)}
}
const setHovered=on=>{if(root.hasAttribute('data-claude-sidebar-hovered')!==on)root.toggleAttribute('data-claude-sidebar-hovered',on)}
const onZoneEnter=()=>setHovered(isClaude())
const onZoneLeave=()=>setHovered(false)
const place=()=>{
frame=0
if(disposed)return
const group=zone()
if(group!==hoverZone){
hoverZone?.removeEventListener('pointerenter',onZoneEnter)
hoverZone?.removeEventListener('pointerleave',onZoneLeave)
hoverZone=group
hoverZone?.addEventListener('pointerenter',onZoneEnter)
hoverZone?.addEventListener('pointerleave',onZoneLeave)
setHovered(false)
}
if(!isClaude())setHovered(false)
const next=findToggle()
if(next!==toggle){
toggle?.removeAttribute('data-claude-sidebar-toggle')
toggle?.removeEventListener('pointerenter',onEnter)
toggle?.removeEventListener('pointerleave',onToggleLeave)
toggle=next
toggle?.setAttribute('data-claude-sidebar-toggle','')
toggle?.addEventListener('pointerenter',onEnter)
toggle?.addEventListener('pointerleave',onToggleLeave)
}
const column=group?.parentElement?.parentElement?.matches?.('[data-tree-split]')?group.parentElement:null
if(column!==shell){
shell?.removeEventListener('animationend',remeasure)
shell?.removeAttribute('data-claude-sidebar-shell')
shell=column
shell?.setAttribute('data-claude-sidebar-shell','')
shell?.addEventListener('animationend',remeasure)
shellObserver.disconnect()
if(shell)shellObserver.observe(shell,{attributes:true,attributeFilter:['style']})
}
const flipped=Boolean(shell)&&!folded()&&onRight()
if(root.hasAttribute('data-claude-sidebar-flipped')!==flipped){
root.toggleAttribute('data-claude-sidebar-flipped',flipped)
remeasure()
}
if(!peeking)return
if(!shell||(folded()&&Date.now()-peekSince>400))setPeek(false)
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const shellObserver=new win.MutationObserver(()=>schedule())
const isFolded=()=>Boolean(shell)&&folded()
const isRtl=()=>root.dir==='rtl'
const onLeft=()=>{
const main=doc.querySelector("[data-tree-group='grp-main']")
if(!shell||!main)return false
const before=Boolean(shell.compareDocumentPosition(main)&win.Node.DOCUMENT_POSITION_FOLLOWING)
return isRtl()?!before:before
}
const onRight=()=>{
const main=doc.querySelector("[data-tree-group='grp-main']")
if(!shell||!main)return false
const after=Boolean(main.compareDocumentPosition(shell)&win.Node.DOCUMENT_POSITION_FOLLOWING)
return isRtl()?!after:after
}
const onEnter=()=>{
overToggle=true
win.clearTimeout(closeTimer)
if(peeking||!isFolded()||!onLeft())return
win.clearTimeout(openTimer)
openTimer=win.setTimeout(()=>{
if(disposed||peeking||!isFolded()||!overToggle)return
setPeek(true)
press()
},80)
}
const onToggleLeave=()=>{overToggle=false;win.clearTimeout(openTimer)}
const held=()=>Boolean(doc.querySelector("[data-radix-popper-content-wrapper]:not(:has([role='tooltip'])), [role='menu'], [role='dialog']"))
const inside=event=>{
const target=event.target
if(target?.closest?.('[data-claude-sidebar-shell], [data-claude-sidebar-toggle], [data-radix-popper-content-wrapper], [data-claude-account-menu]'))return true
const box=shell?.getBoundingClientRect()
return Boolean(box)&&event.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom
}
const cancelLeave=()=>{
if(leaveTimer)win.clearTimeout(leaveTimer)
leaveTimer=0
root.removeAttribute('data-claude-sidebar-peek-leaving')
}
const foldNow=()=>{
win.clearTimeout(closeTimer)
closeTimer=0
if(disposed||!peeking)return
setPeek(false)
if(!folded())press()
}
const fold=()=>{
win.clearTimeout(closeTimer)
closeTimer=0
if(disposed||!peeking||leaveTimer)return
if(held()){closeTimer=win.setTimeout(fold,250);return}
root.setAttribute('data-claude-sidebar-peek-leaving','')
leaveTimer=win.setTimeout(()=>{leaveTimer=0;foldNow()},LEAVE_MS)
}
const onMove=event=>{
if(!peeking)return
if(inside(event)||event.buttons){win.clearTimeout(closeTimer);closeTimer=0;cancelLeave();return}
if(!closeTimer&&!leaveTimer)closeTimer=win.setTimeout(()=>{closeTimer=0;fold()},250)
}
const onWindowLeave=()=>{if(peeking&&!closeTimer&&!leaveTimer)closeTimer=win.setTimeout(()=>{closeTimer=0;fold()},250)}
const onBlur=()=>{if(peeking)foldNow()}
win.addEventListener('blur',onBlur)
const onEdge=event=>{
if(peeking||event.buttons||event.clientX>EDGE||!isClaude()){
if(edgeTimer){win.clearTimeout(edgeTimer);edgeTimer=0}
return
}
if(edgeTimer||!isFolded()||!onLeft())return
edgeTimer=win.setTimeout(()=>{
edgeTimer=0
if(disposed||peeking||!isFolded())return
setPeek(true)
press()
},80)
}
doc.addEventListener('pointermove',onEdge,{capture:true,passive:true})
const onKey=event=>{
if(event.key!=='Escape'||event.defaultPrevented||!peeking||held())return
const at=doc.activeElement
if(!at?.closest?.('[data-claude-sidebar-shell], [data-claude-sidebar-toggle]')||at.closest("input, textarea, [contenteditable='true']"))return
event.preventDefault()
event.stopPropagation()
foldNow()
toggle?.focus({preventScroll:true})
}
doc.addEventListener('keydown',onKey)
const onClick=event=>{
if(ours||!peeking||!event.target?.closest?.('[data-claude-sidebar-toggle]'))return
event.preventDefault()
event.stopPropagation()
win.clearTimeout(closeTimer)
closeTimer=0
setPeek(false)
}
doc.addEventListener('click',onClick,true)
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-slot='statusbar'], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule)
const dirObserver=new win.MutationObserver(schedule)
dirObserver.observe(root,{attributes:true,attributeFilter:['dir','lang']})
place()
return()=>{
disposed=true
observer.disconnect()
dirObserver.disconnect()
shellObserver.disconnect()
doc.removeEventListener('click',onClick,true)
doc.removeEventListener('pointermove',onEdge,{capture:true})
doc.removeEventListener('keydown',onKey)
win.clearTimeout(openTimer)
win.clearTimeout(closeTimer)
win.clearTimeout(edgeTimer)
if(frame)win.cancelAnimationFrame(frame)
win.removeEventListener('blur',onBlur)
if(peeking){setPeek(false);if(!folded())press()}
cancelLeave()
hoverZone?.removeEventListener('pointerenter',onZoneEnter)
hoverZone?.removeEventListener('pointerleave',onZoneLeave)
root.removeAttribute('data-claude-sidebar-hovered')
root.removeAttribute('data-claude-sidebar-flipped')
toggle?.removeAttribute('data-claude-sidebar-toggle')
toggle?.removeEventListener('pointerenter',onEnter)
toggle?.removeEventListener('pointerleave',onToggleLeave)
shell?.removeEventListener('animationend',remeasure)
shell?.removeAttribute('data-claude-sidebar-shell')
}
}
function installClaudeSidebarScrollFade({document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.documentElement||!win)return()=>{}
const marked=new Set()
const onScroll=event=>{
const node=event.target
if(node?.nodeType!==1||!node.closest("[data-tour='sessions-sidebar']"))return
const on=doc.documentElement.dataset.claudeChatLook==='true'&&node.scrollTop>0
if(node.hasAttribute('data-claude-scrolled')===on)return
node.toggleAttribute('data-claude-scrolled',on)
for(const old of marked)if(!old.isConnected)marked.delete(old)
if(on)marked.add(node)
else marked.delete(node)
}
const clear=()=>{
for(const node of marked)node.removeAttribute('data-claude-scrolled')
marked.clear()
}
const look=new win.MutationObserver(()=>{if(doc.documentElement.dataset.claudeChatLook!=='true')clear()})
look.observe(doc.documentElement,{attributes:true,attributeFilter:['data-claude-chat-look']})
doc.addEventListener('scroll',onScroll,{capture:true,passive:true})
return()=>{
look.disconnect()
doc.removeEventListener('scroll',onScroll,{capture:true})
clear()
}
}
function installClaudeVoiceEngineHover({document:doc=globalThis.document,window:win=globalThis.window}={}){
const PAIR="[data-slot='composer-root'] span[data-claude-has~='child-start-voice']"
let pair=null,openTimer=0,closeTimer=0
const chevron=()=>pair?.querySelector(localizedLabels("button[aria-label='Voice chat engine']"))
const menu=()=>{const c=chevron();return c?.getAttribute('aria-expanded')==='true'?doc.getElementById(c.getAttribute('aria-controls')):null}
const press=target=>target.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0,pointerType:'mouse',isPrimary:true}))
const open=()=>{
openTimer=0
const trigger=chevron()
if(!trigger||trigger.disabled||menu())return
press(trigger)
}
const shut=()=>{
closeTimer=0
if(menu())press(doc.body)
}
const onOver=event=>{
if(doc.documentElement.dataset.claudeChatLook!=='true')return
const hit=event.target?.closest?.(PAIR)
const inMenu=Boolean(menu()?.contains(event.target))
if(hit||inMenu){
if(hit)pair=hit
win.clearTimeout(closeTimer);closeTimer=0
if(hit&&!menu()&&!openTimer)openTimer=win.setTimeout(open,150)
return
}
if(openTimer){win.clearTimeout(openTimer);openTimer=0}
if(pair&&menu()&&!closeTimer)closeTimer=win.setTimeout(shut,250)
}
doc.addEventListener('pointerover',onOver,true)
return()=>{
win.clearTimeout(openTimer)
win.clearTimeout(closeTimer)
doc.removeEventListener('pointerover',onOver,true)
}
}
function installClaudeToastEscape({document:doc=globalThis.document}={}){
const onKey=event=>{
if(event.key!=='Escape'||event.defaultPrevented||event.isComposing)return
if(doc.documentElement.getAttribute('data-claude-chat-look')!=='true')return
const surface=event.target?.closest?.("[role='region'] [data-slot='card-stack-surface']")
const dismiss=surface?.querySelector(":scope > div > [data-slot='alert'] > button:last-child, :scope > [data-slot='alert'] > button:last-child")
if(!dismiss||dismiss.disabled)return
event.preventDefault()
dismiss.click()
}
doc.addEventListener('keydown',onKey,true)
return()=>doc.removeEventListener('keydown',onKey,true)
}
function installClaudeComposerBox({document:doc=globalThis.document,window:win=globalThis.window}={}){
let fade=null,box=null,row=null,disposed=false
const setVar=(node,name,value)=>{if(node.style.getPropertyValue(name)!==value)node.style.setProperty(name,value)}
const syncBash=()=>{
if(disposed)return
const surface=fade?.closest?.("[data-slot='composer-surface']")||doc.querySelector("[data-slot='composer-surface']")
if(!surface)return
const editor=surface.querySelector("[data-slot='composer-rich-input'], textarea")
const text=editor?('value' in editor?String(editor.value):String(editor.textContent||'')):''
if(text.trimStart().startsWith('!'))surface.setAttribute('data-claude-bash-mode','true')
else surface.removeAttribute('data-claude-bash-mode')
}
const measure=()=>{
if(disposed)return
const boxRect=box?.getBoundingClientRect()
if(boxRect)setVar(doc.documentElement,'--cs-composer-clearance',Math.round(win.innerHeight-boxRect.top+8)+'px')
else doc.documentElement.style.removeProperty('--cs-composer-clearance')
if(!fade)return
if(boxRect)setVar(fade,'--cs-composer-height',(Math.round(boxRect.height*100)/ 100)+'px')
const attached=Boolean(row&&row.childElementCount>0)
if(fade.hasAttribute('data-claude-attached')!==attached)fade.toggleAttribute('data-claude-attached',attached)
if(attached)setVar(fade,'--cs-attachment-height',(Math.round(row.getBoundingClientRect().height*100)/ 100)+'px')
}
const resize=typeof win.ResizeObserver==='function'?new win.ResizeObserver(measure):null
const children=new win.MutationObserver(()=>find())
const find=()=>{
if(disposed)return
const nextFade=doc.querySelector("[data-slot='composer-root'] [data-slot='composer-fade']")
const nextBox=nextFade?.querySelector(":scope > div:last-child > div:has([data-slot='composer-rich-input'])")||null
const nextRow=nextFade?.querySelector(":scope > [data-slot='composer-attachments']")||null
if(nextFade===fade&&nextBox===box&&nextRow===row){measure();syncBash();return}
if(fade&&fade!==nextFade){fade.removeAttribute('data-claude-attached');fade.style.removeProperty('--cs-composer-height');fade.style.removeProperty('--cs-attachment-height')}
fade=nextFade;box=nextBox;row=nextRow
resize?.disconnect();children.disconnect()
for(const node of[box,row])if(node)resize?.observe(node)
if(fade)children.observe(fade,{childList:true})
if(row)children.observe(row,{childList:true})
measure()
syncBash()
}
const onInput=event=>{if(event.target?.closest?.("[data-slot='composer-surface']"))syncBash()}
doc.addEventListener('input',onInput,true)
const timer=win.setInterval(find,600)
find()
return()=>{
disposed=true
win.clearInterval(timer)
doc.removeEventListener('input',onInput,true)
resize?.disconnect();children.disconnect()
if(fade){fade.removeAttribute('data-claude-attached');fade.style.removeProperty('--cs-composer-height');fade.style.removeProperty('--cs-attachment-height')}
doc.querySelectorAll("[data-slot='composer-surface'][data-claude-bash-mode]").forEach(node=>node.removeAttribute('data-claude-bash-mode'))
doc.documentElement.style.removeProperty('--cs-composer-clearance')
}
}
function claudeContextLevel(pct){
return pct>=90?'danger':pct>=75?'warning':'normal'
}
function installClaudeContextRing({host:api=host,document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
let frame=0,disposed=false,ring=null,offUsage=null
const read=atom=>{try{return atom?.get?.()??null}catch{return null}}
let breakdown=null,breakdownFor=null,breakdownSeq=0,breakdownTimer=0,modelWindow=0
const loadBreakdown=(attempt=0)=>{
win.clearTimeout(breakdownTimer)
const sessionId=read(api?.state?.activeSessionId)
const seq=++breakdownSeq
if(breakdownFor!==sessionId){
breakdown=null
breakdownFor=sessionId
win.hermesDesktop?.api?.({path:'/api/model/info'}).then(info=>{modelWindow=Number(info?.effective_context_length)||0;schedule()},()=>{})
}
if(!sessionId||read(api?.state?.busy)||!api?.request)return schedule()
api.request('session.context_breakdown',{session_id:sessionId}).catch(()=>null).then(answer=>{
if(disposed||seq!==breakdownSeq)return
if(answer&&(answer.context_max>0||answer.categories?.length)){breakdown=answer;schedule()}
else if(attempt<CLAUDE_BREAKDOWN_RETRY_MS.length)breakdownTimer=win.setTimeout(()=>loadBreakdown(attempt+1),CLAUDE_BREAKDOWN_RETRY_MS[attempt])
})
}
const contextUsage=()=>{
const current=claudeFocusedUsage(api)
const shown=!read(api?.state?.busy)&&breakdownFor===read(api?.state?.activeSessionId)?breakdown:null
return current||shown?claudeContextReading(current,shown,modelWindow):null
}
const NS='http://www.w3.org/2000/svg'
const R=6,C=2*Math.PI*R
const source=()=>[...doc.querySelectorAll(CLAUDE_CONTEXT_ITEM)].find(b=>claudeContextPercent(b.textContent)!=null)
const anchor=item=>{
if(!ring)return
const box=ring.getBoundingClientRect()
const left=Math.round(box.left)+'px',top=Math.round(box.top)+'px'
if(item.style.left!==left)item.style.left=left
if(item.style.top!==top)item.style.top=top
}
const build=()=>{
const button=doc.createElement('button')
button.type='button'
button.dataset.claudeContextRing=''
const svg=doc.createElementNS(NS,'svg')
svg.setAttribute('viewBox','0 0 14 14')
svg.setAttribute('aria-hidden','true')
for(const part of['track','fill']){
const circle=doc.createElementNS(NS,'circle')
circle.setAttribute('cx','7');circle.setAttribute('cy','7');circle.setAttribute('r',String(R))
circle.dataset.part=part
svg.append(circle)
}
button.append(svg)
button.addEventListener('click',event=>{
event.stopPropagation()
const item=source()
if(!item)return togglePop(button)
anchor(item)
for(const type of['pointerdown','mousedown','pointerup','mouseup'])item.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,button:0,pointerType:'mouse'}))
})
return button
}
let pop=null
const closePop=()=>{pop?.remove();pop=null}
const togglePop=button=>{
if(pop)return closePop()
const usage=contextUsage()
pop=doc.createElement('div')
pop.dataset.claudeContextPop=''
pop.setAttribute('role','status')
const head=doc.createElement('div')
head.dataset.claudeContextPopHead=''
const known=Boolean(usage&&usage.context_max)
const pct=known?Math.max(0,Math.min(100,Number(usage.context_percent)||0)):0
const lead=doc.createElement('span')
lead.textContent=known?skinText('context-used',Math.round(pct)):skinText('context-none')
head.append(lead)
if(known){
const detail=doc.createElement('span')
detail.textContent=(usage.context_estimated?'~':'')+claudeTokens(usage.context_used||0)+' / '+claudeTokens(usage.context_max)+' ('+Math.round(pct)+'%)'
head.append(detail)
}
const bar=doc.createElement('div')
bar.dataset.claudeContextPopBar=''
bar.dataset.level=claudeContextLevel(pct)
bar.setAttribute('role','progressbar')
bar.setAttribute('aria-label',skinText('context-window'))
bar.setAttribute('aria-valuemin','0')
bar.setAttribute('aria-valuemax','100')
bar.setAttribute('aria-valuenow',String(Math.round(pct)))
const fill=doc.createElement('div')
fill.style.width=pct+'%'
bar.append(fill)
pop.append(head,bar)
const rows=claudeUsageRows(doc,claudeUsageExtras(api))
if(rows.length){
const extra=doc.createElement('div')
extra.dataset.claudeContextPopExtra=''
extra.append(...rows)
pop.append(extra)
}
doc.body.append(pop)
const box=button.getBoundingClientRect()
pop.style.left=Math.round(Math.max(8,Math.min(win.innerWidth-pop.offsetWidth-8,box.right-pop.offsetWidth)))+'px'
pop.style.top=Math.round(box.top-pop.offsetHeight-8)+'px'
}
const onOutside=event=>{if(pop&&!pop.contains(event.target)&&!ring?.contains(event.target))closePop()}
doc.addEventListener('pointerdown',onOutside,true)
const place=()=>{
frame=0
if(disposed)return
const item=source()
const usage=contextUsage()
const usageExtras=claudeUsageExtras(api)
const effort=doc.querySelector(CLAUDE_EFFORT_TRIGGER)||doc.querySelector(CLAUDE_MODEL_TRIGGER)
for(const old of doc.querySelectorAll('[data-claude-context-source]'))if(old!==item){old.removeAttribute('data-claude-context-source');old.style.removeProperty('left');old.style.removeProperty('top')}
if(!effort){ring?.remove();return}
if(!ring)ring=build()
if(effort.nextElementSibling!==ring)effort.after(ring)
if(item){
if(!item.hasAttribute('data-claude-context-source'))item.setAttribute('data-claude-context-source','')
if(item.getAttribute('data-state')==='open'||item.getAttribute('aria-expanded')==='true'){
anchor(item)
const panel=item.getAttribute('aria-controls')&&doc.getElementById(item.getAttribute('aria-controls'))
if(panel){
let block=panel.querySelector(':scope > [data-claude-usage-extra]')
const key=JSON.stringify(usageExtras)
if(!usageExtras.length)block?.remove()
else if(!block||block.dataset.claudeUsageKey!==key){
block?.remove()
block=doc.createElement('div')
block.dataset.claudeUsageExtra=''
block.dataset.claudeUsageKey=key
block.append(...claudeUsageRows(doc,usageExtras))
panel.append(block)
}
}
}
}
ring.toggleAttribute('data-panel',!!item)
const pct=usage?Number(usage.context_percent)||0:item?claudeContextPercent(item.textContent):0
const used=usage&&usage.context_max?(usage.context_estimated?'~':'')+claudeTokens(usage.context_used||0)+'/'+claudeTokens(usage.context_max):(item?.querySelector('.truncate')?.textContent.trim()||'')
const extras=usageExtras.map(([,value])=>value.split(' · ')[0])
const label=skinText('context-label',Math.round(pct))+(used?' ('+used+')':'')+(extras.length?' · '+extras.join(' · ').replace(/% hit/,'% cache hit'):'')
if(ring.getAttribute('aria-label')!==label)ring.setAttribute('aria-label',label)
const empty=Math.round(pct)===0&&!used&&!extras.length
if(ring.hasAttribute('data-empty')!==empty)ring.toggleAttribute('data-empty',empty)
const tip=skinText('context-used',Math.round(pct))+(used?' · '+used:'')
if(ring.dataset.claudeTip!==tip)ring.dataset.claudeTip=tip
const dash=(C*pct / 100).toFixed(2)+' '+C.toFixed(2)
const fill=ring.querySelector("[data-part='fill']")
if(fill.getAttribute('stroke-dasharray')!==dash)fill.setAttribute('stroke-dasharray',dash)
const level=claudeContextLevel(pct)
if(ring.dataset.level!==level)ring.dataset.level=level
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], [data-radix-popper-content-wrapper], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule,{childList:true,subtree:true,characterData:true})
win.addEventListener('resize',schedule)
const stopLanguage=onSkinLanguageChange(win,schedule)
place()
offUsage=api?.state?.focusedUsage?.listen?.(schedule)
const offBreakdown=[api?.state?.busy?.listen?.(()=>loadBreakdown()),api?.state?.activeSessionId?.listen?.(()=>loadBreakdown())]
loadBreakdown()
return()=>{
disposed=true
observer.disconnect()
stopLanguage()
win.removeEventListener('resize',schedule)
offUsage?.()
offBreakdown.forEach(off=>off?.())
win.clearTimeout(breakdownTimer)
doc.removeEventListener('pointerdown',onOutside,true)
closePop()
if(frame)win.cancelAnimationFrame(frame)
for(const old of doc.querySelectorAll('[data-claude-context-source]')){old.removeAttribute('data-claude-context-source');old.style.removeProperty('left');old.style.removeProperty('top')}
ring?.remove()
ring=null
}
}
const CLAUDE_DETAILS_ICONS={
computer:'<rect x="2.75" y="3.25" width="10.5" height="7" rx="1"/><path d="M1.75 12.75h12.5"/>',
folder:'<path d="M2.75 4.25c0-.55.45-1 1-1h2.6l1.3 1.5h4.6c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1h-8.5c-.55 0-1-.45-1-1z"/>',
branch:'<circle cx="4.75" cy="3.75" r="1.25"/><circle cx="4.75" cy="12.25" r="1.25"/><circle cx="11.25" cy="5.25" r="1.25"/><path d="M4.75 5v6M11.25 6.5c0 2.75-6.5 1.75-6.5 4.5"/>',
diff:'<rect x="2.75" y="2.75" width="10.5" height="10.5" rx="1.5"/><path d="M8 4.75v3.5M6.25 6.5h3.5M6.25 10.75h3.5"/>',
task:'<rect x="2.75" y="3.25" width="10.5" height="9.5" rx="1.5"/><path d="M5.25 6.5 7 8l-1.75 1.5M8.25 10h2.5"/>',
failed:'<path d="M8 2.75 13.25 8 8 13.25 2.75 8z"/><path d="M8 5.75v2.75M8 10.5v.01"/>'
}
const CLAUDE_CONTEXT_CATEGORY_LABELS={conversation:'Conversation',mcp:'MCP',memory:'Memory',rules:'Rules',skills:'Skills',subagent_definitions:'Subagent definitions',system_prompt:'System prompt',tool_definitions:'Tool definitions'}
const CLAUDE_BREAKDOWN_RETRY_MS=[1000,4000,12000]
const CLAUDE_DETAILS_CONNECTORS=3
function claudeElapsed(seconds){
const total=Math.max(0,Math.floor(seconds))
const minutes=Math.floor(total / 60)
return minutes?minutes+'m '+String(total%60).padStart(2,'0')+'s':total+'s'
}
const CLAUDE_SIDE_PANES_STORE_KEY='claude-chat-look.side-panes'
const CLAUDE_SIDE_PANES_MAX_SESSIONS=30
const CLAUDE_SIDE_PANES_MAX_ITEMS=50
const CLAUDE_SIDE_PANES_KEEP_DAYS=30
const CLAUDE_SIDE_PANES_MAX_CHARS=128*1024
function createClaudeSidePanes({api=null,document:doc=globalThis.document,window:win=globalThis.window}={}){
const read=atom=>{try{return atom?.get?.()??null}catch{return null}}
const sessionId=()=>read(api?.state?.focusedSessionId)
const storedSessionId=()=>read(api?.state?.focusedStoredSessionId)
const ask=(method,params)=>api?.request?api.request(method,params).catch(()=>null):Promise.resolve(null)
const el=(tag,attrs={},...children)=>{
const node=doc.createElement(tag)
for(const[name,value]of Object.entries(attrs)){
if(name==='text')node.textContent=value
else if(name==='onclick')node.addEventListener('click',value)
else node.setAttribute(name,value)
}
node.append(...children.filter(Boolean))
return node
}
const host=el('div',{'data-claude-side-pane':'',role:'region'})
const offs=[]
const listeners=new Set()
let shown=null,poll=0
const records=(()=>{
let parsed={}
try{parsed=JSON.parse(readSkinStoredText(win,CLAUDE_SIDE_PANES_STORE_KEY)||'{}')||{}}catch{parsed={}}
for(const record of Object.values(parsed)){
record.open=Array.isArray(record.open)?record.open:[]
record.chat=Array.isArray(record.chat)?record.chat:[]
record.finished=Array.isArray(record.finished)?record.finished:[]
for(const turn of record.chat)if(turn.answer==null&&!turn.error)turn.error='No answer: Hermes was reloaded first.'
}
return parsed
})()
const DRAFT=''
const recordOf=key=>records[key]||(records[key]={at:Date.now(),open:[],chat:[],finished:[]})
const current=()=>recordOf(storedSessionId()||DRAFT)
const save=record=>{
record.at=Date.now()
const cutoff=Date.now()-CLAUDE_SIDE_PANES_KEEP_DAYS*24*60*60*1000
const kept=Object.entries(records)
.filter(([key,item])=>key!==DRAFT&&item.at>=cutoff&&(item.open.length||item.chat.length||item.finished.length))
.sort((a,b)=>b[1].at-a[1].at)
.slice(0,CLAUDE_SIDE_PANES_MAX_SESSIONS)
.map(([key,item])=>[key,{at:item.at,open:item.open,chat:item.chat.slice(-CLAUDE_SIDE_PANES_MAX_ITEMS).map(({question,answer,error})=>({question,answer,error})),finished:item.finished.slice(0,CLAUDE_SIDE_PANES_MAX_ITEMS)}])
let text=JSON.stringify(Object.fromEntries(kept))
while(text.length>CLAUDE_SIDE_PANES_MAX_CHARS&&kept.length){
const oldest=kept[kept.length-1][1]
if(kept.length>1)kept.pop()
else if(oldest.chat.length)oldest.chat.shift()
else if(oldest.finished.length)oldest.finished.pop()
else break
text=JSON.stringify(Object.fromEntries(kept))
}
writeSkinStoredText(win,CLAUDE_SIDE_PANES_STORE_KEY,text)
}
const tasksView=el('div',{'data-claude-tasks':''})
let live={subagents:[],delegations:[],processes:[]},liveSession=null
const expanded=new Set()
let finishedOpen=true
const taskRow=(key,title,end,tone,detail)=>{
const open=expanded.has(key)
const head=el('button',{type:'button','data-claude-task-head':'','aria-expanded':String(open),onclick:()=>{open?expanded.delete(key):expanded.add(key);renderTasks()}},
claudeGlyph(doc,CLAUDE_PANE_ICONS['chevron-down']),
el('span',{'data-claude-task-title':'',text:title,title}),
el('span',{'data-claude-task-end':'',...(tone?{'data-tone':tone}:{}),text:end}))
return el('div',{'data-claude-task':''},head,open&&detail?el('div',{'data-claude-task-detail':''},...detail):null)
}
const line=(label,value)=>value?el('div',{'data-claude-task-line':''},el('span',{text:label}),el('span',{text:String(value)})):null
const renderTasks=()=>{
const now=Date.now()/ 1000
const running=[
...live.subagents.map(agent=>taskRow('agent:'+agent.subagent_id,agent.goal||'Subagent',agent.started_at?claudeElapsed(now-agent.started_at):'Running','',
[line('Model',agent.model),line('Tools used',agent.tool_count),line('Now',agent.last_tool)])),
...live.processes.filter(proc=>proc.status==='running').map(proc=>taskRow('proc:'+proc.session_id,proc.command||'Background command',claudeElapsed(proc.uptime_seconds||0),'',
[line('Folder',proc.cwd),proc.output_preview?el('pre',{'data-claude-task-output':'',text:proc.output_preview}):null,
el('button',{type:'button','data-claude-task-stop':'',text:skinText('Stop'),onclick:()=>{ask('process.kill',{session_id:sessionId(),process_id:proc.session_id}).then(refresh)}})]))
]
const done=[
...current().finished.map(agent=>taskRow('done:'+agent.key,agent.goal||'Subagent',agent.status==='failed'?'Failed':agent.duration?claudeElapsed(agent.duration):'Done',agent.status==='failed'?'failed':'',
[line('Model',agent.model),agent.summary?el('div',{'data-claude-task-summary':'',text:agent.summary}):null])),
...live.delegations.map(task=>taskRow('failed:'+task.delegation_id+':'+task.task_index,task.goal||'Delegated task','Failed','failed',[task.error?el('div',{'data-claude-task-summary':'',text:task.error}):null])),
...live.processes.filter(proc=>proc.status!=='running').map(proc=>taskRow('proc:'+proc.session_id,proc.command||'Background command',proc.exit_code?'Exit '+proc.exit_code:'Done',proc.exit_code?'failed':'',
[proc.output_preview?el('pre',{'data-claude-task-output':'',text:proc.output_preview}):null]))
]
const group=(title,rows,toggle)=>el('section',{'data-claude-task-group':''},
el(toggle?'button':'div',{'data-claude-task-group-title':'',...(toggle?{type:'button','aria-expanded':String(finishedOpen),onclick:toggle}:{})},
toggle?claudeGlyph(doc,CLAUDE_PANE_ICONS['chevron-down']):null,el('span',{text:title}),el('span',{'data-claude-task-count':'',text:String(rows.length)})),
...(toggle&&!finishedOpen?[]:rows))
const parts=[]
if(running.length)parts.push(group('Running',running))
if(done.length)parts.push(group('Finished',done,()=>{finishedOpen=!finishedOpen;renderTasks()}))
if(!parts.length)parts.push(el('div',{'data-claude-side-empty':''},el('p',{text:skinText('No background tasks')}),el('p',{text:skinText('Subagents and background commands from this session show here.')})))
tasksView.replaceChildren(...parts)
}
const fileFinished=entry=>{
const record=current()
if(record.finished.some(item=>item.key===entry.key))return
record.finished.unshift(entry)
save(record)
}
const refresh=async()=>{
if(doc.hidden)return
const id=sessionId()
if(!id){live={subagents:[],delegations:[],processes:[]};liveSession=null;renderTasks();return}
const[agents,processes]=await Promise.all([ask('subagent.list',{session_id:id}),ask('process.list',{session_id:id})])
if(id!==sessionId())return
const next=agents?.subagents||[]
if(liveSession===id){
for(const agent of live.subagents){
if(next.some(item=>item.subagent_id===agent.subagent_id))continue
fileFinished({key:agent.subagent_id,goal:agent.goal,model:agent.model,status:'completed',duration:agent.started_at?Date.now()/ 1000-agent.started_at:0})
}
}
live={subagents:next,delegations:agents?.delegations||[],processes:processes?.processes||[]}
liveSession=id
if(shown==='tasks')renderTasks()
else if(shown==='runs')renderRuns()
else if(shown==='plan')renderPlan()
}
const planView=el('div',{'data-claude-plan':''})
const renderPlan=()=>{
const cards=[...doc.querySelectorAll('[data-claude-todo-card]')]
const latest=cards.at(-1)
let items=latest?[...latest.querySelectorAll('[data-claude-todo-row]')].map(r=>({
status:r.dataset.status||'pending',
text:r.querySelector('[data-claude-todo-text]')?.textContent?.trim()||''
})).filter(item=>item.text):[]
if(!items.length){
items=[...doc.querySelectorAll("[data-claude-task-section='true'] [data-slot='status-row']")].map(r=>({
status:r.dataset.status||(r.querySelector('.codicon-check')?'completed':'pending'),
text:r.textContent.trim()
})).filter(item=>item.text)
}
if(!items.length){
planView.replaceChildren(el('div',{'data-claude-side-empty':''},
el('p',{text:skinText('No plan yet')}),
el('p',{text:skinText('Tasks from this session show here.')})))
return
}
const doneCount=items.filter(item=>item.status==='completed').length
const marks={in_progress:'●',completed:'✓',cancelled:'×',pending:'○'}
const badges={in_progress:'In progress',completed:'Done',cancelled:'Cancelled',pending:'Pending'}
planView.replaceChildren(
el('div',{'data-claude-plan-head':''},
el('span',{text:skinText('Plan')}),
el('span',{text:doneCount+' / '+items.length})),
...items.map(item=>el('div',{'data-claude-plan-row':'','data-status':item.status},
el('span',{'data-claude-plan-mark':'','aria-hidden':'true',text:marks[item.status]||'○'}),
el('span',{text:item.text}),
el('span',{'data-claude-plan-badge':'',text:badges[item.status]||'Pending'}))))
}
const runsView=el('div',{'data-claude-runs':''})
const renderRuns=()=>{
const rows=[]
for(const stack of doc.querySelectorAll('[data-claude-tool-stack]')){
const label=stack.querySelector('[data-claude-tool-stack-label]')?.textContent?.trim()||''
if(!label)continue
const time=stack.querySelector('[data-claude-tool-stack-time]')
const diff=stack.querySelector('[data-claude-tool-stack-diff]')
const meta=[
stack.hasAttribute('data-live')?'Running':'',
time&&!time.hidden?time.textContent.trim():'',
diff&&!diff.hidden?diff.textContent.trim():''
].filter(Boolean).join(' · ')
rows.push(el('div',{'data-claude-run-row':'',...(stack.querySelector('[data-error]')?{'data-error':'true'}:{})},
el('span',{text:label}),
meta?el('span',{'data-claude-run-meta':'',text:meta}):null))
}
for(const proc of live.processes){
const title=proc.command||'Background command'
const failed=proc.status!=='running'&&Boolean(proc.exit_code)
const meta=proc.status==='running'?claudeElapsed(proc.uptime_seconds||0):proc.exit_code?'Exit '+proc.exit_code:'Done'
rows.push(el('div',{'data-claude-run-row':'',...(failed?{'data-error':'true'}:{})},
el('span',{text:title}),
el('span',{'data-claude-run-meta':'',text:meta})))
}
if(!rows.length){
runsView.replaceChildren(el('div',{'data-claude-side-empty':''},
el('p',{text:skinText('No runs yet')}),
el('p',{text:skinText('Commands and tool runs from this session show here.')})))
return
}
runsView.replaceChildren(...rows)
}
const onComplete=event=>{
const payload=event?.payload||{}
if(payload.depth||(event?.session_id&&event.session_id!==sessionId()))return
fileFinished({key:payload.subagent_id||payload.goal||String(Date.now()),goal:payload.goal,model:payload.model,status:payload.status,duration:payload.duration_seconds,summary:payload.summary})
if(shown==='tasks')renderTasks()
}
if(typeof api?.onEvent==='function'){
const off=api.onEvent('subagent.complete',onComplete)
if(typeof off==='function')offs.push(off)
}
const chatView=el('div',{'data-claude-side-chat':''})
const chatLog=el('div',{'data-claude-side-chat-log':'','aria-live':'polite'})
const input=el('textarea',{'data-claude-side-chat-input':'',rows:'1'})
const send=el('button',{type:'button','data-claude-side-chat-send':'',text:'↑'})
const labelComposer=()=>{
input.placeholder=skinText('Ask a side question')
input.setAttribute('aria-label',skinText('Side question'))
send.setAttribute('aria-label',skinText('Send'))
}
labelComposer()
chatView.append(chatLog,el('div',{'data-claude-side-chat-composer':''},input,send))
const inlineMarkdown=text=>text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).filter(Boolean).map(part=>
/^`[^`]+`$/.test(part)?el('code',{text:part.slice(1,-1)})
:/^\*\*[^*]+\*\*$/.test(part)?el('strong',{text:part.slice(2,-2)})
:doc.createTextNode(part))
const answerBlocks=text=>{
const blocks=[]
const lines=text.split('\n')
let paragraph=[],list=null
const endParagraph=()=>{
if(paragraph.length)blocks.push(el('p',{},...inlineMarkdown(paragraph.join('\n'))))
paragraph=[]
}
for(let index=0;index<lines.length;index++){
const line=lines[index]
if(/^\s*```/.test(line)){
endParagraph()
list=null
const code=[]
for(index++;index<lines.length&&!/^\s*```/.test(lines[index]);index++)code.push(lines[index])
blocks.push(el('pre',{},el('code',{text:code.join('\n')})))
continue
}
const item=/^\s*(?:([-*])|\d+\.)\s+(.*)$/.exec(line)
if(item){
endParagraph()
const tag=item[1]?'UL':'OL'
if(list?.tagName!==tag){list=el(tag.toLowerCase());blocks.push(list)}
list.append(el('li',{},...inlineMarkdown(item[2])))
continue
}
if(!line.trim()){endParagraph();continue}
list=null
paragraph.push(line)
}
endParagraph()
return blocks
}
const hideStyle=el('style',{'data-claude-side-chat-hide':''})
doc.head.append(hideStyle)
const askedHere=new Set()
const ANSWER_WAIT_MS=120*1000
const answerTimers=new Map()
const stopWaiting=turn=>{
win.clearTimeout(answerTimers.get(turn))
answerTimers.delete(turn)
}
const EARLY_ANSWER_KEEP_MS=10*1000,EARLY_ANSWERS_MAX=8
const earlyAnswers=new Map()
const forgetEarlyAnswer=taskId=>{
win.clearTimeout(earlyAnswers.get(taskId)?.timer)
earlyAnswers.delete(taskId)
}
const keepEarlyAnswer=(taskId,text)=>{
if(earlyAnswers.size>=EARLY_ANSWERS_MAX)forgetEarlyAnswer(earlyAnswers.keys().next().value)
forgetEarlyAnswer(taskId)
earlyAnswers.set(taskId,{text,timer:win.setTimeout(()=>earlyAnswers.delete(taskId),EARLY_ANSWER_KEEP_MS)})
}
const hideAnswers=()=>{hideStyle.textContent=askedHere.size?[...askedHere].map(taskId=>'[data-message-id="btw-complete-'+taskId.replace(/[^\w-]/g,'')+'"]').join(',')+'{display:none!important}':''}
const renderChat=()=>{
const id=sessionId()
const turns=current().chat
if(!turns.length){
chatLog.replaceChildren(el('div',{'data-claude-side-empty':''},el('p',{text:skinText('pane-sidechat')}),
el('p',{text:skinText(id?'Ask about this session. The answer comes from what it already knows and stays out of the conversation.':'Send a message first: a side chat asks about a started session.')})))
}else{
chatLog.replaceChildren(...turns.flatMap(turn=>[
el('div',{'data-claude-side-chat-question':'',text:turn.question}),
turn.answer
?el('div',{'data-claude-side-chat-answer':''},...answerBlocks(turn.answer))
:el('div',{'data-claude-side-chat-answer':'',...(turn.error?{'data-tone':'failed'}:{}),text:turn.error?skinText(turn.error):skinText('think-0')})
]))
chatLog.scrollTop=chatLog.scrollHeight
}
input.disabled=!id
send.disabled=!id
}
const submit=async()=>{
const question=input.value.trim()
const id=sessionId()
if(!question||!id)return
input.value=''
const record=current()
const turn={question,answer:null,error:'',taskId:''}
record.chat.push(turn)
save(record)
renderChat()
answerTimers.set(turn,win.setTimeout(()=>{
answerTimers.delete(turn)
if(turn.answer!=null||turn.error)return
turn.error='No answer came back.'
save(record)
if(shown==='sidechat')renderChat()
},ANSWER_WAIT_MS))
try{
const result=await api.request('prompt.btw',{session_id:id,text:question})
turn.taskId=String(result?.task_id||'')
if(turn.taskId){askedHere.add(turn.taskId);hideAnswers()}else turn.error='No answer came back.'
const early=earlyAnswers.get(turn.taskId)
if(early){
forgetEarlyAnswer(turn.taskId)
stopWaiting(turn)
turn.answer=early.text
}
}catch(error){
turn.error='Couldn’t ask: '+(error?.message||error)
}
if(turn.error)stopWaiting(turn)
save(record)
if(shown==='sidechat')renderChat()
}
send.addEventListener('click',submit)
input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();submit()}})
if(typeof api?.onEvent==='function'){
const off=api.onEvent('btw.complete',event=>{
const taskId=event?.payload?.task_id
if(!taskId)return
if(!askedHere.has(taskId)){keepEarlyAnswer(taskId,String(event.payload.text||'').trim());return}
for(const record of Object.values(records)){
const turn=record.chat.find(item=>item.taskId===taskId)
if(!turn)continue
stopWaiting(turn)
turn.answer=String(event.payload.text||'').trim()
save(record)
}
if(shown==='sidechat')renderChat()
})
if(typeof off==='function')offs.push(off)
}
let lastStored=storedSessionId(),lastRuntime=sessionId()
const onSession=()=>{
const stored=storedSessionId(),runtime=sessionId()
if(!lastStored&&stored&&runtime&&runtime===lastRuntime&&records[DRAFT]){
records[stored]=records[DRAFT]
delete records[DRAFT]
save(records[stored])
}else if(stored!==lastStored&&records[DRAFT]&&!stored){
records[DRAFT]={at:Date.now(),open:[],chat:[],finished:[]}
}
if(runtime!==lastRuntime){live={subagents:[],delegations:[],processes:[]};liveSession=null}
lastStored=stored
lastRuntime=runtime
if(shown==='tasks'){renderTasks();refresh()}
else if(shown==='sidechat')renderChat()
else if(shown==='plan')renderPlan()
else if(shown==='runs'){renderRuns();refresh()}
for(const listener of listeners)listener()
}
for(const atom of[api?.state?.focusedSessionId,api?.state?.focusedStoredSessionId]){
if(typeof atom?.listen!=='function')continue
const off=atom.listen(onSession)
if(typeof off==='function')offs.push(off)
}
offs.push(onSkinLanguageChange(win,()=>{
labelComposer()
if(shown==='tasks')renderTasks()
else if(shown==='sidechat')renderChat()
else if(shown==='plan')renderPlan()
else if(shown==='runs')renderRuns()
}))
return{
element:host,
isOpen:id=>current().open.includes(id),
setOpen:(id,on)=>{
const record=current()
record.open=record.open.filter(item=>item!==id).concat(on?[id]:[])
save(record)
},
subscribe:listener=>{listeners.add(listener);return()=>listeners.delete(listener)},
show:id=>{
if(id===shown)return
shown=id
win.clearInterval(poll)
poll=0
host.replaceChildren(...(id==='tasks'?[tasksView]:id==='sidechat'?[chatView]:id==='plan'?[planView]:id==='runs'?[runsView]:[]))
if(id==='tasks'){renderTasks();refresh();poll=win.setInterval(refresh,2000)}
if(id==='sidechat'){renderChat();input.focus()}
if(id==='plan'){renderPlan();poll=win.setInterval(renderPlan,2000)}
if(id==='runs'){renderRuns();refresh();poll=win.setInterval(()=>{renderRuns();refresh()},2000)}
},
dispose:()=>{
win.clearInterval(poll)
for(const timer of answerTimers.values())win.clearTimeout(timer)
answerTimers.clear()
for(const taskId of[...earlyAnswers.keys()])forgetEarlyAnswer(taskId)
for(const off of offs)off()
listeners.clear()
hideStyle.remove()
host.remove()
}
}
}
function installClaudeSessionDetails({host:api=typeof host==='undefined'?null:host,document:doc=globalThis.document,window:win=globalThis.window}={}){
if(!doc?.body||!win)return()=>{}
const root=doc.documentElement
const OPEN='data-claude-details-open'
let panel=null,poll=0,offUsage=null,showAllConnectors=false
let facts={git:null,servers:null,tasks:null,connections:null}
const read=atom=>{try{return atom?.get?.()??null}catch{return null}}
const el=(tag,attrs={},...children)=>{
const node=doc.createElement(tag)
for(const[name,value]of Object.entries(attrs)){
if(name==='text')node.textContent=value
else if(name==='onclick')node.addEventListener('click',value)
else node.setAttribute(name,value)
}
node.append(...children.filter(Boolean))
return node
}
const icon=name=>claudeGlyph(doc,CLAUDE_DETAILS_ICONS[name])
const row=(lead,text,end=null,onClick=null)=>{
const node=el(onClick?'button':'div',{'data-claude-details-row':'',...(onClick?{type:'button',onclick:onClick}:{})},lead,text)
if(end)node.append(end)
return node
}
const text=(value,note='')=>el('span',{'data-claude-details-text':'',title:value+note},value,note?el('span',{'data-claude-details-note':'',text:note}):null)
const end=(value,tone='')=>el('span',{'data-claude-details-end':'',...(tone?{'data-tone':tone}:{}),text:value})
const section=(title,...rows)=>el('section',{'data-claude-details-section':''},el('div',{'data-claude-details-title':'',text:title}),...rows)
const environment=()=>{
const cwd=String(read(api?.state?.cwd)||'')
const id=read(api?.state?.connectionId)
const connection=id?(facts.connections||[]).find(item=>item.id===id):null
const where=!id||connection?.kind==='local'?skinText('details-this-computer'):connection?.label||id
const rows=[row(icon('computer'),text(where))]
if(cwd){
const name=cwd.replace(/[\\/]+$/,'').split(/[\\/]/).pop()||cwd
const parent=cwd.slice(0,Math.max(0,cwd.length-name.length)).replace(/[\\/]+$/,'')
rows.push(row(icon('folder'),text(name,parent?' · '+parent:'')))
}
const branchLabel=facts.git?.branch||(facts.git?.detached?'HEAD (detached)':'')
if(branchLabel)rows.push(row(icon('branch'),text(branchLabel)))
return section(skinText('details-environment'),...rows)
}
let modelWindow=0
let breakdown=null,breakdownFor=null,breakdownLoading=false,breakdownSeq=0,breakdownTimer=0
const loadBreakdown=(attempt=0)=>{
win.clearTimeout(breakdownTimer)
const sessionId=read(api?.state?.activeSessionId)
const seq=++breakdownSeq
if(breakdownFor!==sessionId)breakdown=null
if(!sessionId||read(api?.state?.busy)||!api?.request){breakdown=null;breakdownFor=sessionId;breakdownLoading=false;render();return}
breakdownLoading=true
api.request('session.context_breakdown',{session_id:sessionId}).catch(()=>null).then(answer=>{
if(seq!==breakdownSeq||!panel)return
if(!answer||!(answer.context_max>0||answer.categories?.length)){
if(attempt<CLAUDE_BREAKDOWN_RETRY_MS.length)breakdownTimer=win.setTimeout(()=>loadBreakdown(attempt+1),CLAUDE_BREAKDOWN_RETRY_MS[attempt])
else{breakdown=null;breakdownLoading=false;render()}
return
}
breakdown=answer
breakdownFor=sessionId
breakdownLoading=false
render()
})
}
const context=()=>{
const current=read(api?.state?.focusedUsage)||{}
const shown=!read(api?.state?.busy)&&breakdownFor===read(api?.state?.activeSessionId)?breakdown:null
const usage=claudeContextReading(current,shown,modelWindow)
const categories=shown?.categories||[]
const max=Number(usage.context_max)||0
const used=Number(usage.context_used)||0
const pct=Math.max(0,Math.min(100,Math.round(Number(usage.context_percent)||0)))
const tilde=usage.context_estimated?'~':''
const label=max?tilde+claudeTokens(used)+' / '+claudeTokens(max):usage.total>0?claudeTokens(usage.total)+' tok':''
const rows=[]
if(max||label)rows.push(el('div',{'data-claude-details-usage':''},el('span',{text:max?skinText('context-used',tilde+pct):''}),el('span',{text:label})))
const segmentTotal=max||categories.reduce((sum,category)=>sum+(category.tokens||0),0)||used||1
const bar=el('div',{'data-claude-context-pop-bar':'','aria-hidden':'true'})
for(const category of categories){
const segment=el('span')
segment.style.background=category.color
segment.style.width=(category.tokens||0)/ segmentTotal*100+'%'
bar.append(segment)
}
rows.push(bar)
const share=tokens=>max?(tokens / max*100).toFixed(1)+'%':''
const categoryRow=(swatch,name,tokens)=>el('div',{'data-claude-details-category':''},swatch,el('span',{text:name}),el('span',{text:tokens}),max?el('span',{text:''}):null)
for(const category of categories){
const swatch=el('span',{'data-claude-details-swatch':''})
swatch.style.background=category.color
const name=CLAUDE_CONTEXT_CATEGORY_LABELS[category.id]?skinText('context-'+category.id):category.label
const line=categoryRow(swatch,name,'~'+claudeTokens(category.tokens||0))
if(max)line.lastChild.textContent=share(category.tokens||0)
rows.push(line)
}
if(max&&categories.length){
const line=categoryRow(el('span',{'data-claude-details-swatch':'','data-free':''}),skinText('context-free'),claudeTokens(Math.max(0,max-used)))
line.lastChild.textContent=share(Math.max(0,max-used))
rows.push(line)
}
if(usage.compressions!==undefined)rows.push(el('div',{'data-claude-details-note':'',text:skinText('details-compressions',usage.compressions)}))
if(!categories.length)rows.push(el('div',{'data-claude-details-note':'',text:skinText(breakdownLoading?'context-loading':'context-empty')}))
return section(skinText('details-context'),...rows)
}
const connectors=()=>{
const servers=(facts.servers||[]).filter(server=>!server.disabled)
if(!servers.length)return null
const state=server=>server.needs_auth?end(skinText('details-sign-in'),'warn')
:server.status==='failed'?end(skinText('details-failed'),'danger')
:server.status==='connecting'?end(skinText('details-connecting'))
:null
const shown=showAllConnectors?servers:servers.slice(0,CLAUDE_DETAILS_CONNECTORS)
const rows=shown.map(server=>row(el('span',{'data-claude-details-badge':'',text:(server.name[0]||'?').toUpperCase()}),text(server.name),state(server)))
if(servers.length>CLAUDE_DETAILS_CONNECTORS){
const more=row(null,text(skinText(showAllConnectors?'details-show-less':'details-show-more')),null,()=>{showAllConnectors=!showAllConnectors;render()})
more.setAttribute('data-claude-details-more','')
rows.push(more)
}
return section(skinText('details-connectors'),...rows)
}
const changes=()=>{
const git=facts.git
if(!git||!(git.added||git.removed||git.changed||git.conflicted))return null
const counts=el('span',{'data-claude-details-text':''},
el('span',{'data-claude-diff-added':'',text:'+'+(git.added||0)}),' ',
el('span',{'data-claude-diff-removed':'',text:'−'+(git.removed||0)}))
const open=()=>{
const tab=doc.querySelector("[data-claude-side-tab='review']")
const tool=doc.querySelector("[data-claude-pane-tool='diff']")
if(tab)tab.click()
else if(tool?.getAttribute('aria-pressed')!=='true')tool?.click()
}
return section(skinText('details-changes'),row(icon('diff'),counts,null,open))
}
const tasks=()=>{
const live=facts.tasks?.subagents||[]
const failed=facts.tasks?.delegations||[]
if(!live.length&&!failed.length)return null
const now=Date.now()/ 1000
const rows=live.map(task=>row(icon('task'),text(task.goal||task.last_tool||skinText('details-task')),task.started_at?end(claudeElapsed(now-task.started_at)):null))
if(failed.length)rows.push(row(icon('failed'),text(skinText('details-failed-count',failed.length)),null))
return section(skinText('details-tasks'),...rows)
}
const render=()=>{
if(!panel)return
panel.replaceChildren(...[environment(),context(),connectors(),changes(),tasks()].filter(Boolean))
}
const refresh=async()=>{
const cwd=String(read(api?.state?.cwd)||'')
const sessionId=read(api?.state?.focusedSessionId)
const ask=(method,params)=>api?.request?api.request(method,params).catch(()=>null):null
const[git,servers,list,connections]=await Promise.all([
cwd?(win.hermesDesktop?.git?.repoStatus?win.hermesDesktop.git.repoStatus(cwd).catch(()=>null):win.hermesDesktop?.api?win.hermesDesktop.api({path:'/api/git/status?cwd='+encodeURIComponent(cwd)}).catch(()=>null):null):null,
ask('mcp.servers.status',{}),
sessionId?ask('subagent.list',{session_id:sessionId}):null,
api?.connections?api.connections().catch(()=>null):null
])
if(!panel)return
facts={git,servers:servers?.servers||null,tasks:list,connections}
render()
}
const place=()=>{
const main=doc.querySelector("[data-tree-group='grp-main']")?.getBoundingClientRect()
const right=main&&main.width?Math.max(0,Math.round(win.innerWidth-main.right))+'px':'0px'
if(root.style.getPropertyValue('--cs-details-right')!==right)root.style.setProperty('--cs-details-right',right)
}
const sync=()=>doc.querySelector("[data-claude-pane-tool='details']")?.setAttribute('aria-pressed',String(Boolean(panel)))
const onVisibilityChange=()=>{
if(!panel||doc.hidden)return
place()
refresh()
}
const close=()=>{
panel?.remove()
panel=null
win.clearInterval(poll)
doc.removeEventListener('visibilitychange',onVisibilityChange)
win.clearTimeout(breakdownTimer)
breakdownSeq++
offUsage?.()
offUsage=null
root.removeAttribute(OPEN)
root.style.removeProperty('--cs-details-right')
sync()
}
const open=()=>{
panel=el('aside',{'data-claude-details':'','aria-label':skinText('Session details')})
doc.body.append(panel)
root.setAttribute(OPEN,'')
place()
render()
refresh()
const offs=[api?.state?.focusedUsage?.listen?.(render),api?.state?.busy?.listen?.(()=>loadBreakdown()),api?.state?.activeSessionId?.listen?.(()=>loadBreakdown())]
offUsage=()=>offs.forEach(off=>off?.())
loadBreakdown()
win.hermesDesktop?.api?.({path:'/api/model/info'}).then(info=>{modelWindow=Number(info?.effective_context_length)||0;if(panel)render()},()=>{})
poll=win.setInterval(()=>{
if(doc.hidden)return
place()
refresh()
},5000)
doc.addEventListener('visibilitychange',onVisibilityChange)
sync()
}
const onToggle=()=>{if(panel)close();else open()}
const onOutside=event=>{
if(!panel||!root.hasAttribute('data-claude-panel-frame'))return
if(panel.contains(event.target)||event.target.closest?.("[data-claude-pane-tool='details']"))return
close()
}
doc.addEventListener('pointerdown',onOutside,true)
const frameWatch=new win.MutationObserver(()=>{if(panel)place()})
frameWatch.observe(root,{attributes:true,attributeFilter:['data-claude-panel-frame']})
const onResize=()=>{if(panel)place()}
root.addEventListener('claude-session-details',onToggle)
win.addEventListener('resize',onResize)
const stopLanguage=onSkinLanguageChange(win,render)
const hole=el('div',{'data-claude-details-hole':'','aria-hidden':'true'})
doc.body.append(hole)
return()=>{
hole.remove()
stopLanguage()
root.removeEventListener('claude-session-details',onToggle)
doc.removeEventListener('pointerdown',onOutside,true)
frameWatch.disconnect()
win.removeEventListener('resize',onResize)
close()
}
}
function installClaudeAccountRow({host:api=host,document:doc=document,window:win=window}={}){
let bar=null,row=null,menu=null,frame=0,disposed=false
const profileName=()=>String(api?.state?.profile?.get?.()||'default')
let identity={key:'',name:'',avatar:''},identityRun=0,identityRetries=0,identityRetry=0,identityPendingKey=''
const agentName=()=>identity.name||profileName()
const loadIdentity=async()=>{
const profile=profileName(),key=`${api?.state?.connectionId?.get?.()||''}/${profile}`
if(identity.key===key||identityPendingKey===key||typeof api?.request!=='function')return
identityPendingKey=key
const run=++identityRun
identity={key:'',name:'',avatar:''}
try{
const listing=await api.request('profiles.list',{include_sessions:false})
if(run!==identityRun)return
const entry=(listing?.profiles||[]).find(row=>(row?.name||'default')===profile)
identity={key,name:'',avatar:''}
identityRetries=0
if(!entry)return paint()
identity={key,name:String(entry.display_name||entry.bot_title||'').trim(),avatar:''}
paint()
if(!entry.has_avatar)return
const asset=await api.request('profiles.get_asset',{name:entry.name,asset:'avatar'})
const data=typeof asset?.data==='string'&&asset.found!==false?asset.data:''
if(run!==identityRun||!/^data:image\/(png|jpeg|webp|gif|svg\+xml);/.test(data))return
identity={...identity,avatar:data}
paint()
}catch(error){
if(run===identityRun&&identityRetries++<10)identityRetry=win.setTimeout(()=>{if(!disposed)void loadIdentity()},3000)
}finally{
if(run===identityRun)identityPendingKey=''
}
}
const openSettings=()=>{
const native=doc.querySelector(localizedLabels("[data-titlebar-cluster] button[aria-label='Open settings']"))
if(native)native.click()
else api?.navigate?.('/settings')
}
const closeMenu=()=>{
menu?.remove()
menu=null
row?.setAttribute('aria-expanded','false')
}
const item=(label,run,{hint='',icon='',tag=''}={})=>{
const button=doc.createElement('button')
button.type='button'
button.setAttribute('role','menuitem')
button.dataset.claudeAccountItem=''
if(icon){
const glyph=doc.createElement('i')
glyph.className=`codicon codicon-${icon}`
glyph.setAttribute('aria-hidden','true')
button.append(glyph)
}
const text=doc.createElement('span')
text.dataset.claudeAccountLabel=''
text.textContent=label
button.append(text)
if(tag){
const muted=doc.createElement('span')
muted.dataset.claudeAccountTag=''
muted.textContent=tag
text.append(' ',muted)
}
if(hint){
const kbd=doc.createElement('kbd')
kbd.textContent=hint
button.append(kbd)
}
button.addEventListener('click',()=>{closeMenu();run()})
return button
}
const nextFrame=()=>nextAnimationFrame(win)
const nativeGatewayTrigger=()=>doc.querySelector("[data-slot='connection-switcher'] button[aria-haspopup='menu']")
const activeGatewayLabel=()=>{
const label=nativeGatewayTrigger()?.getAttribute('aria-label')||''
const split=label.indexOf(': ')
return split>=0?label.slice(split+2):''
}
const viaNativeGatewayMenu=async pick=>{
const trigger=nativeGatewayTrigger()
if(!trigger?.id)return false
const root=doc.documentElement
root.dataset.claudeGatewayProxy=''
try{
trigger.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0,pointerType:'mouse'}))
for(let attempt=0;attempt<30;attempt++){
await nextFrame()
const native=doc.querySelector(`[role='menu'][aria-labelledby='${win.CSS.escape(trigger.id)}']`)
if(!native)continue
const target=pick(native)
if(target){target.click();return true}
break
}
doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
return false
}finally{
await nextFrame()
delete root.dataset.claudeGatewayProxy
}
}
const fillGateways=async container=>{
let connections=[]
try{connections=(await api?.connections?.())||[]}catch{connections=[]}
if(!menu||!container.isConnected)return
const active=activeGatewayLabel()
if(connections.length>1)for(const connection of connections){
const label=String(connection.label||connection.id)
const tag={local:skinText('gateway-local'),remote:skinText('gateway-remote'),ssh:'SSH',cloud:skinText('gateway-cloud')}[connection.kind]||''
const button=item(label,()=>viaNativeGatewayMenu(native=>
[...native.querySelectorAll("[role='menuitemradio']")].find(row=>row.textContent.trim()===label)),{tag})
button.setAttribute('role','menuitemradio')
button.dataset.claudeAccountGateway=connection.kind||''
button.setAttribute('aria-checked',String(active?label===active:Boolean(connection.primary)))
const check=doc.createElement('i')
check.className='codicon codicon-check'
check.setAttribute('aria-hidden','true')
button.append(check)
container.append(button)
}
}
const manageGateways=()=>viaNativeGatewayMenu(native=>
[...native.querySelectorAll("[role='menuitem']")].pop()).then(opened=>{if(!opened)openSettings()})
const openCommandCenter=()=>{
const native=doc.querySelector("[data-slot='statusbar'] button:has(svg[class*='tabler-icon-command'])")
if(native)native.click()
else api?.navigate?.('/command-center')
}
const keyHint=(id,fallback)=>claudeKeybind(win,id,fallback).join(/Mac/i.test(win.navigator?.platform||'')?'':'+')
const settingsHint=()=>keyHint('nav.settings','mod+,')
const toggleMenu=()=>{
if(menu)return closeMenu()
void loadIdentity()
menu=doc.createElement('div')
menu.setAttribute('role','menu')
menu.dataset.claudeAccountMenu=''
menu.addEventListener('focusout',event=>{
const to=event.relatedTarget
if(!menu||!to||menu.contains(to)||row?.contains(to))return
closeMenu()
row?.focus()
})
const head=doc.createElement('div')
head.dataset.claudeAccountMenuHead=''
head.textContent=agentName()
const gateways=doc.createElement('div')
gateways.dataset.claudeAccountGateways=''
const separator=doc.createElement('div')
separator.dataset.claudeAccountSeparator=''
separator.setAttribute('role','separator')
menu.append(head,gateways,separator,item(skinText('settings'),openSettings,{hint:settingsHint(),icon:'settings-gear'}),item(skinText('command-center'),openCommandCenter,{hint:keyHint('nav.commandCenter','mod+.'),icon:'dashboard'}),item(skinText('manage-gateways'),manageGateways,{icon:'server-environment'}),item(skinText('profiles'),()=>api?.navigate?.('/profiles'),{icon:'account'}))
void fillGateways(gateways)
doc.body.append(menu)
const rect=row.getBoundingClientRect()
const rtl=doc.documentElement.dir==='rtl'
const rawLeft=rtl?rect.right-menu.offsetWidth:rect.left
menu.style.left=`${Math.max(8,Math.min(Math.round(rawLeft),Math.max(8,win.innerWidth-menu.offsetWidth-8)))}px`
menu.style.bottom=`${win.innerHeight-rect.top+6}px`
row.setAttribute('aria-expanded','true')
menu.querySelector('button')?.focus()
}
const paint=()=>{
if(!row)return
const name=agentName(),gateway=activeGatewayLabel()
const set=(selector,text)=>{const node=row.querySelector(selector);if(node.textContent!==text)node.textContent=text}
set('[data-claude-account-name]',name)
set('[data-claude-account-org]',gateway?` · ${gateway}`:'')
setAttributeIfChanged(row,'aria-label',skinText('account-settings'))
const avatar=row.querySelector('[data-claude-account-avatar]')
if(identity.avatar){
const image=avatar.querySelector('img')
if(image?.getAttribute('src')!==identity.avatar){
const next=doc.createElement('img')
next.alt=''
next.src=identity.avatar
avatar.replaceChildren(next)
}
}else if(avatar.textContent!==name.slice(0,1).toUpperCase()||avatar.querySelector('img')){
avatar.textContent=name.slice(0,1).toUpperCase()
}
}
const build=()=>{
row=doc.createElement('button')
row.type='button'
row.dataset.claudeAccountRow=''
row.setAttribute('aria-haspopup','menu')
row.setAttribute('aria-expanded','false')
row.setAttribute('aria-label',skinText('account-settings'))
const avatar=doc.createElement('span')
avatar.dataset.claudeAccountAvatar=''
avatar.setAttribute('aria-hidden','true')
const label=doc.createElement('span')
label.dataset.claudeAccountText=''
const name=doc.createElement('span')
name.dataset.claudeAccountName=''
const org=doc.createElement('span')
org.dataset.claudeAccountOrg=''
label.append(name,org)
const caret=doc.createElement('i')
caret.className='codicon codicon-chevron-down'
caret.setAttribute('aria-hidden','true')
row.append(avatar,label,caret)
row.addEventListener('click',toggleMenu)
bar=doc.createElement('div')
bar.dataset.claudeAccountBar=''
bar.append(row)
paint()
}
const place=()=>{
frame=0
if(disposed)return
if(menu&&doc.querySelector("[data-slot='dialog-content'], div.fixed.z-50 [role='dialog'], button[aria-label='Close settings']"))closeMenu()
const sidebar=doc.querySelector("[data-tour='sessions-sidebar']")
const zone=(sidebar||doc).closest?.("[data-tree-group='grp-sessions']")||doc.querySelector("[data-tree-group='grp-sessions']")
if(zone&&zone!==watchedZone){
zoneSize?.disconnect()
watchedZone=zone
zoneWidth=null
zoneSize=win.ResizeObserver?new win.ResizeObserver(onZoneResize):null
zoneSize?.observe(zone)
}
const folded=Boolean(zone)&&(zoneWidth??zone.getBoundingClientRect().width)<120
if(doc.documentElement.hasAttribute('data-claude-sidebar-folded')!==folded)doc.documentElement.toggleAttribute('data-claude-sidebar-folded',folded)
const overlay=sidebar?.closest("[data-narrow-overlay]")||null
const barFolded=folded&&!overlay
if(bar&&bar.hasAttribute('data-claude-folded')!==barFolded)bar.toggleAttribute('data-claude-folded',barFolded)
if(!sidebar)return
if(!row)build()
const host=overlay||zone||sidebar
if(host.lastElementChild!==bar)host.append(bar)
if(bar.hasAttribute('data-claude-folded')!==barFolded)bar.toggleAttribute('data-claude-folded',barFolded)
paint()
}
let watchedZone=null,zoneSize=null,zoneWidth=null
const onZoneResize=entries=>{
const entry=entries[entries.length-1]
zoneWidth=entry.borderBoxSize?.[0]?.inlineSize??entry.contentRect.width
schedule()
}
const schedule=()=>{if(!frame&&!disposed)frame=win.requestAnimationFrame(place)}
const onPointer=event=>{if(menu&&!menu.contains(event.target)&&!row?.contains(event.target))closeMenu()}
const onKey=event=>{
if(moveMenuFocus(menu,event))return
if(event.key!=='Escape'||!menu)return
event.preventDefault()
event.stopPropagation()
closeMenu()
row?.focus()
}
const observer=watchBodyOutsideRegions(win,doc,".xterm, [data-slot='thread'], .cm-editor, [data-claude-changes-diffs], [contenteditable='true'], textarea",schedule)
const refresh=()=>{paint();void loadIdentity()}
const offProfile=api?.state?.profile?.subscribe?.(refresh)
const offConnection=api?.state?.connectionId?.subscribe?.(refresh)
const offGateway=api?.state?.gateway?.subscribe?.(state=>{if(state==='open')refresh()})
const onRouteChange=()=>closeMenu()
doc.addEventListener('pointerdown',onPointer,true)
doc.addEventListener('keydown',onKey,true)
win.addEventListener('hashchange',onRouteChange)
place()
return()=>{
disposed=true
observer.disconnect()
zoneSize?.disconnect()
doc.documentElement.removeAttribute('data-claude-sidebar-folded')
if(frame)win.cancelAnimationFrame(frame)
offProfile?.()
offConnection?.()
offGateway?.()
identityRun++
win.clearTimeout(identityRetry)
doc.removeEventListener('pointerdown',onPointer,true)
doc.removeEventListener('keydown',onKey,true)
win.removeEventListener('hashchange',onRouteChange)
closeMenu()
bar?.remove()
bar=row=null
}
}
function readSkinSettingsGroup(key,defaults){
let stored={}
try{stored=JSON.parse(readSkinStoredText(globalThis.window,key)||'{}')||{}}catch{stored={}}
return{...defaults,...stored}
}
function writeSkinSettingsGroup(key,defaults,name,value){
const updated={...readSkinSettingsGroup(key,defaults),[name]:value}
writeSkinStoredText(globalThis.window,key,JSON.stringify(updated))
announceSkinSettingsChange(key)
}
function skinGroupToggle(key,defaults,name,label){
return{
type:'toggle',
label,
read:()=>Boolean(readSkinSettingsGroup(key,defaults)[name]),
write:on=>writeSkinSettingsGroup(key,defaults,name,on)
}
}
function skinGroupChoice(key,defaults,name,title,options){
return{
type:'choice',
title,
options,
read:()=>String(readSkinSettingsGroup(key,defaults)[name]),
write:id=>{
const option=options.find(entry=>entry.id===id)
if(option)writeSkinSettingsGroup(key,defaults,name,option.value)
}
}
}
function skinSettingsPageRows({openGreetingName}){
const positions=[{id:'auto',value:'auto',label:'Automatic'},{id:'left',value:'left',label:'Left'},{id:'right',value:'right',label:'Right'}]
const general=[
{
type:'choice',
title:'Composer width',
options:COMPOSER_WIDTH_STEPS.map(([mode,label])=>({id:mode,value:mode,label})),
read:readComposerWidthMode,
write:setComposerWidthMode
},
{
type:'toggle',
label:'Pinned user messages',
read:()=>readPinnedUserMessagesMode()==='hermes',
write:on=>setPinnedUserMessagesMode(on?'hermes':'off')
},
{
type:'toggle',
label:'Clean transcript',
read:()=>readCleanTranscriptMode()==='on',
write:on=>setCleanTranscriptMode(on?'on':'off')
},
{
type:'choice',
title:'Transcript style',
options:[['default','Default'],['terminal','Terminal']].map(([id,label])=>({id,value:id,label})),
read:readTranscriptStyleMode,
write:setTranscriptStyleMode
},
{
type:'toggle',
label:'ASCII backdrop',
read:()=>readAsciiBackdropMode()==='on',
write:on=>setAsciiBackdropMode(on?'on':'off')
},
{type:'name',title:'your-name',read:()=>readGreetingName()||skinText('Not set'),open:openGreetingName}
]
const files=[
skinGroupChoice(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'treePosition','File tree position',positions),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'previewTabs','Preview tabs'),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'autoSave','Auto save'),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'tabIndents','Tab key indents'),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'wordWrap','Word wrap'),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'indentGuides','Indent guides'),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'showWhitespace','Show whitespace'),
skinGroupToggle(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'scrollPastEnd','Scroll past end'),
skinGroupChoice(CLAUDE_FILES_SETTINGS_KEY,CLAUDE_FILES_DEFAULTS,'tabSize','Tab size',[2,4,8].map(size=>({id:String(size),value:size,label:String(size)})))
]
const terminal=[
skinGroupChoice(CLAUDE_TERMINAL_SETTINGS_KEY,CLAUDE_TERMINAL_DEFAULTS,'cursorStyle','Cursor style',
[['block','Block'],['bar','Bar'],['underline','Underline']].map(([id,label])=>({id,value:id,label}))),
skinGroupToggle(CLAUDE_TERMINAL_SETTINGS_KEY,CLAUDE_TERMINAL_DEFAULTS,'cursorBlink','Blink cursor'),
skinGroupToggle(CLAUDE_TERMINAL_SETTINGS_KEY,CLAUDE_TERMINAL_DEFAULTS,'copyOnSelect','Copy on select'),
skinGroupChoice(CLAUDE_TERMINAL_SETTINGS_KEY,CLAUDE_TERMINAL_DEFAULTS,'scrollback','Scrollback',
[1000,5000,10000].map(size=>({id:String(size),value:size,label:skinText('lines',size.toLocaleString(skinIntlLocale()))})))
]
const changes=[
skinGroupChoice(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'listPosition','File list position',positions),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'groupByFolder','Group files by folder'),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'separateGenerated','Separate test, build, and generated files'),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'sideBySide','Side by side'),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'wordWrap','Word wrap'),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'highlightWords','Highlight changed words'),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'hideWhitespace','Hide whitespace changes'),
skinGroupToggle(CLAUDE_CHANGES_SETTINGS_KEY,CLAUDE_CHANGES_DEFAULTS,'hermesView','Hermes view')
]
return{general,files,terminal,changes}
}
function useSkinSettingsRevision(){
const[revision,setRevision]=React.useState(0)
React.useEffect(()=>{
const target=globalThis.window
const refresh=()=>setRevision(value=>value+1)
target.addEventListener(skinSettingsChangedEvent(),refresh)
return()=>target.removeEventListener(skinSettingsChangedEvent(),refresh)
},[])
return revision
}
function renderSkinSettingRow(row){
if(row.type==='toggle'){
return React.createElement(hermesSdk.ToggleRow,{label:skinText(row.label),checked:row.read(),onChange:on=>row.write(Boolean(on))})
}
if(row.type==='choice'){
const segmented=React.createElement(hermesSdk.SegmentedControl,{
options:row.options.map(option=>({id:option.id,label:skinText(option.label)})),
value:row.read(),
sizing:'content',
onChange:id=>row.write(id)
})
return React.createElement(hermesSdk.ListRow,{title:skinText(row.title),action:segmented})
}
const change=React.createElement(hermesSdk.Button,{type:'button',variant:'outline',size:'sm',onClick:()=>row.open()},skinText('Change…'))
return React.createElement(hermesSdk.ListRow,{title:skinText(row.title),description:row.read(),action:change})
}
function SkinSettingsRows({rows}){
useSkinSettingsRevision()
return React.createElement('div',null,...rows.map(renderSkinSettingRow))
}
function skinSettingsPageSupported(ctx){
if(!ctx||typeof ctx.registerSettingsPage!=='function')return false
if(typeof React==='undefined'||!React||typeof React.createElement!=='function')return false
if(typeof React.useState!=='function'||typeof React.useEffect!=='function')return false
if(typeof hermesSdk==='undefined'||!hermesSdk)return false
return['ToggleRow','ListRow','SegmentedControl','Button'].every(name=>Boolean(hermesSdk[name]))
}
function registerSkinSettingsPage(ctx,{openGreetingName}){
if(!skinSettingsPageSupported(ctx))return null
const rows=skinSettingsPageRows({openGreetingName})
const rowsPage=list=>()=>React.createElement(SkinSettingsRows,{rows:list})
const register=()=>ctx.registerSettingsPage({
id:'settings',
title:'Claude Skin',
icon:'paintcan',
render:rowsPage(rows.general),
children:[
{id:'files',title:skinText('files'),render:rowsPage(rows.files)},
{id:'terminal',title:skinText('pane-terminal'),render:rowsPage(rows.terminal)},
{id:'changes',title:skinText('details-changes'),render:rowsPage(rows.changes)}
]
})
let unregister=register()
const stopLanguage=globalThis.window?onSkinLanguageChange(globalThis.window,()=>{
if(typeof unregister==='function')unregister()
unregister=register()
}):()=>{}
ctx.onDispose?.(stopLanguage)
return()=>unregister?.()
}
function skinRepeater(ctx){
if(typeof ctx.setInterval==='function')return(task,delay)=>ctx.setInterval(task,delay)
return(task,delay)=>{
const timer=globalThis.setInterval(task,delay)
return()=>globalThis.clearInterval(timer)
}
}
function adoptSkinStorage(ctx){
pluginStorage=ctx.storage
let legacyStorage=null
try{legacyStorage=globalThis.window?.localStorage??null}catch{legacyStorage=null}
skinStorageReady=migrateLegacySkinStorage(ctx.storage,legacyStorage)
}
export default{
id:ID,
name:'Claude Skin',
register(ctx){
let windowKind=null
try{windowKind=new URLSearchParams(globalThis.location?.search||'').get('win')}catch{}
if(['hud','overlay','quick','wake'].includes(windowKind)){
ctx.register({id:'theme',area:THEMES_AREA,data:CLAUDE_THEME})
return
}
const installSafely=(name,install)=>{
try{
ctx.onDispose(install())
}catch(error){
console.warn('[claude-chat-look] '+name+' failed',error)
}
}
adoptSkinStorage(ctx)
if(globalThis.document?.head)installSafely('skin text',()=>installSkinText({i18n:ctx.i18n}))
const updater=createSkinUpdater(ctx.storage)
ctx.onDispose(()=>updater.dispose())
if(globalThis.document?.body)updater.start()
if(globalThis.document?.body)installSafely('has marks',installClaudeHasMarks)
if(globalThis.document?.body)installSafely('account row',installClaudeAccountRow)
if(globalThis.document?.body)installSafely('approval dock',installClaudeApprovalDock)
if(globalThis.document?.body){
const strip=document.createElement('div')
strip.dataset.claudeUpdateDock='skin'
strip.hidden=true
document.body.append(strip)
const unmount=updater.mount(strip)
ctx.onDispose(()=>{unmount();strip.remove()})
installSafely('backend dock',()=>installClaudeBackendDock({skin:strip}))
}
const words=list=>['claude','skin',...list.split(' ')]
let cancelGreetingDialogTimer=()=>{}
const openGreetingNameSoon=()=>{
cancelGreetingDialogTimer()
if(typeof ctx.setTimeout==='function'){
cancelGreetingDialogTimer=ctx.setTimeout(openGreetingNameDialog,60)
return
}
const timer=globalThis.setTimeout(openGreetingNameDialog,60)
cancelGreetingDialogTimer=()=>globalThis.clearTimeout(timer)
}
const flip=(read,write,[one,other],shown)=>({detail:()=>skinText(shown[read()]),run:()=>write(read()===one?other:one)})
const skinSettings=[
{id:'toggle-composer-width',label:'Claude Skin: Composer width',keywords:words('composer width narrow full hermes'),
detail:()=>COMPOSER_WIDTH_MODES[readComposerWidthMode()].label,
run:()=>setComposerWidthMode(COMPOSER_WIDTH_MODES[readComposerWidthMode()].next)},
{id:'toggle-pinned-user-messages',label:'Claude Skin: Pinned user messages',keywords:words('pinned sticky user message prompt hermes'),
...flip(readPinnedUserMessagesMode,setPinnedUserMessagesMode,['hermes','off'],{hermes:'Hermes',off:'Off'})},
{id:'toggle-clean-transcript',label:'Claude Skin: Clean transcript',keywords:words('clean transcript tool calls interim messages'),
...flip(readCleanTranscriptMode,setCleanTranscriptMode,['on','off'],{on:'On',off:'Off'})},
{id:'toggle-transcript-style',label:'Claude Skin: Transcript style',keywords:words('transcript style terminal monospace default'),
...flip(readTranscriptStyleMode,setTranscriptStyleMode,['default','terminal'],{default:'Default',terminal:'Terminal'})},
{id:'toggle-ascii-backdrop',label:'Claude Skin: ASCII backdrop',keywords:words('ascii backdrop glyphs water ripple empty landing'),
...flip(readAsciiBackdropMode,setAsciiBackdropMode,['on','off'],{on:'On',off:'Off'})},
{id:'set-greeting-name',label:'Claude Skin: Your name',keywords:words('name greeting hello welcome user landing'),opens:true,
detail:()=>readGreetingName()||skinText('Not set'),
run:openGreetingNameSoon}
]
ctx.onDispose(()=>{
cancelGreetingDialogTimer()
closeGreetingNameDialog?.()
})
if(globalThis.document?.body){
installSafely('ascii backdrop',installClaudeAsciiBackdrop)
let openSearch
installSafely('search dialog',()=>{
const search=installClaudeSearchDialog({host,runAction:ctx.runAction,listActions:ctx.listActions,settings:skinSettings})
openSearch=search.open
return search.dispose
})
installSafely('sidebar more',()=>installClaudeSidebarMore({runAction:ctx.runAction,openSearch}))
installSafely('title menu',installClaudeTitleMenu)
installSafely('transcript',installClaudeTranscript)
installSafely('model pill',installClaudeModelPill)
installSafely('tool payload',installClaudeToolPayload)
installSafely('tool stacks',installClaudeToolStacks)
installSafely('context ring',installClaudeContextRing)
installSafely('session details',installClaudeSessionDetails)
installSafely('composer box',installClaudeComposerBox)
installSafely('voice tips',installClaudeVoiceTips)
installSafely('header tips',installClaudeHeaderTips)
installSafely('sidebar history',installClaudeSidebarHistory)
installSafely('sidebar peek',installClaudeSidebarPeek)
installSafely('sidebar scroll fade',installClaudeSidebarScrollFade)
installSafely('voice engine hover',installClaudeVoiceEngineHover)
installSafely('toast escape',installClaudeToastEscape)
}
if(globalThis.document?.body)installSafely('pane tools',()=>installClaudePaneTools({runAction:ctx.runAction,listActions:ctx.listActions,paneVisibility:host.paneVisibility,revealPane:host.revealPane,undismissPane:host.undismissPane,workspace:host.state?.cwd,pluginDecisions:host.pluginDecisions}))
if(globalThis.document?.body)installSafely('terminal header',installClaudeTerminalHeader)
if(globalThis.document?.body)installSafely('file browser',installClaudeFileBrowser)
if(globalThis.document?.body)installSafely('browser annotate',installClaudeBrowserAnnotate)
if(globalThis.document?.body)installSafely('changes',()=>installClaudeChanges({state:host.state}))
let uninstallStyle
let disposed=false
ctx.onDispose(()=>{
disposed=true
uninstallStyle?.()
})
if(globalThis.document?.body)queueMicrotask(()=>{
if(!disposed)uninstallStyle=installChatStyleRuntime({repeat:skinRepeater(ctx)})
})
ctx.register({id:'theme',area:THEMES_AREA,data:CLAUDE_THEME})
registerSkinSettingsPage(ctx,{openGreetingName:openGreetingNameSoon})
for(const setting of skinSettings){
ctx.register({
id:setting.id,
area:PALETTE_AREA,
data:{id:'claude-chat-look.'+setting.id,label:setting.label,detail:setting.detail,detailVariant:'state',keepOpen:!setting.opens,keywords:setting.keywords,run:setting.run}
})
}
}
}
// BEGIN GENERATED UPDATE RUNTIME
const UPDATE_REPO='MrSakal/hermes-claude-skin'
const UPDATE_FEED=`https://api.github.com/repos/${UPDATE_REPO}/releases`
const UPDATE_TAKES_BETAS=/-beta\.\d+$/.test(BUILD_ID)
const UPDATE_INTERVAL_MS=3_600_000
const UPDATE_PAGE_SIZE=30
const UPDATE_LIMIT=1_000_000
const UPDATE_RELOAD_GRACE_MS=10_000
const UPDATE_RECEIPT_KEY='update-pending'
const UPDATE_CACHE_KEY='update-cache:'+UPDATE_REPO
const UPDATE_DONE_KEY='last-update'
const UPDATE_BACKUP_FILE='update-rollback.js'
const UPDATE_CSS=`
.claude-update-button{box-sizing:border-box;position:relative;display:flex;align-items:center;gap:4px;width:100%;height:28px;min-width:0;padding:0 8px 0 6px;border:0;border-radius:6px;background:var(--cs-profile-hover,var(--ui-row-hover-background,rgb(128 128 128 / 12%)));color:var(--cs-ink-2,var(--ui-text-secondary,#666));font:inherit;font-size:13px;line-height:20px;text-align:start;cursor:pointer;outline:none}
.claude-update-button[hidden]{display:none!important}
button.claude-update-button:is(:hover,:active){background:var(--cs-rail-active,var(--ui-row-active-background,rgb(128 128 128 / 20%)))}
button.claude-update-button:focus-visible{box-shadow:inset 0 0 0 1px var(--cs-rail,#111),0 0 0 1px var(--ui-accent,#D97757),0 0 6px 1px color-mix(in srgb,var(--ui-accent,#D97757) 60%,transparent)}
.claude-update-title,.claude-update-status-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.claude-update-title{color:var(--cs-ink,var(--ui-text-primary,#171717));font-weight:500}
.claude-update-status-text{color:var(--cs-ink-3,var(--ui-text-tertiary,#737373))}
.claude-update-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.claude-update-arrow{display:grid;flex:none;place-items:center;margin-inline-start:auto;color:var(--cs-ink-3,var(--ui-text-tertiary,#737373))}
button.claude-update-button:hover .claude-update-arrow{color:var(--cs-ink-2,var(--ui-text-secondary,#666))}
.claude-update-arrow svg{display:block;width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round}
.claude-update-status{padding-inline-start:2px;cursor:default}
.claude-update-lead{display:grid;flex:none;place-items:center;width:24px;height:24px;color:var(--ui-accent,#D97757)}
.claude-update-spinner{box-sizing:border-box;width:16px;height:16px;border:1.5px solid currentColor;border-top-color:transparent;border-radius:50%;animation:claude-update-spin .8s linear infinite}
.claude-update-tip{position:fixed;z-index:2147483000;box-sizing:border-box;max-width:280px;padding:3px 8px;border:0;border-radius:6px;background:var(--cs-tip-fill,var(--cs-raised,var(--ui-editor-surface-background,#fff)));box-shadow:inset 0 0 0 1px var(--cs-tip-ring,var(--cs-edge,var(--ui-stroke-tertiary,#e5e5e5))),0 1px 2px rgb(11 11 11 / 6%),0 2px 8px rgb(0 0 0 / 24%);color:var(--cs-tip-ink,var(--cs-ink,var(--ui-text-primary,#171717)));font-size:13px;font-weight:400;line-height:18px;white-space:nowrap;pointer-events:none}
.claude-update-tip[data-wrap]{width:max-content;max-width:240px;white-space:normal;overflow-wrap:anywhere}
.claude-update-panel{box-sizing:border-box;position:fixed;z-index:10000;overflow:auto;overscroll-behavior:contain;width:320px;max-height:320px;padding:0 18px;border:0;border-radius:10px;background:var(--cs-menu-bg,var(--cs-card,var(--ui-editor-surface-background,#fff)));color:var(--cs-ink,var(--ui-text-primary,#171717));box-shadow:0 0 0 1px var(--cs-menu-edge,var(--ui-stroke-secondary,#e5e5e5)),0 8px 24px var(--cs-menu-shadow,#0000001f),0 2px 6px #00000014;font:13px/19px var(--font-sans,system-ui),sans-serif}
.claude-update-panel[hidden],.claude-update-tip[hidden]{display:none!important}
.claude-update-release{padding-block:16px;border-block-end:1px solid var(--ui-stroke-secondary,#e5e5e5)}
.claude-update-release:last-child{border-block-end:none}
.claude-update-release>header{display:flex;gap:8px;align-items:center;margin-block-end:9px;font-size:11px}
.claude-update-release>header>time{margin-inline-start:auto;font-size:10px;color:var(--ui-text-tertiary,#737373)}
.claude-update-release>header>.claude-update-tag{padding:1px 6px;border-radius:999px;font-size:9px;background:var(--ui-row-hover-background,#f3f3f3)}
.claude-update-release :is(h3,h4){margin:8px 0 4px;font-size:12px;font-weight:600;line-height:18px}
.claude-update-release :is(p,ul){margin-block:5px;color:var(--ui-text-secondary,#666)}
.claude-update-release p{white-space:pre-wrap;overflow-wrap:anywhere}
.claude-update-release ul{padding-inline-start:16px}
.claude-update-release li{margin-block:3px;overflow-wrap:anywhere}
.claude-update-release figure{margin:10px 0}
.claude-update-release figure>img{display:block;max-width:100%;max-height:180px;width:auto;height:auto;margin-inline:auto;border-radius:8px;object-fit:contain}
.claude-update-release>.claude-update-image-fallback{font-size:11px;color:var(--ui-text-tertiary,#737373)}
.claude-update-panel>.claude-update-error{padding-block:16px;white-space:pre-wrap;color:var(--ui-text-primary,#171717)}
@keyframes claude-update-spin{to{transform:rotate(1turn)}}
@media(prefers-reduced-motion:reduce){.claude-update-spinner{animation:none}}
`
function releaseRank(tag){
const parts=/^v(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/.exec(typeof tag==='string'?tag:'')
if(!parts)return null
return[Number(parts[1]),Number(parts[2]),Number(parts[3]),parts[4]===undefined?Number.MAX_SAFE_INTEGER:Number(parts[4])]
}
function isNewerRelease(tag,than){
const a=releaseRank(tag),b=releaseRank(than)
if(!a||!b)return false
const at=a.findIndex((part,index)=>part!==b[index])
return at>=0&&a[at]>b[at]
}
function isBetaTag(tag){
return /-beta\.\d+$/.test(typeof tag==='string'?tag:'')
}
function releasePlugin(release){
if(!release||release.draft||!releaseRank(release.tag_name))return null
const betaTag=isBetaTag(release.tag_name)
if(betaTag!==Boolean(release.prerelease)||(betaTag&&!UPDATE_TAKES_BETAS))return null
const file=Array.isArray(release.assets)?release.assets.find(asset=>asset?.name==='plugin.js'):null
const sha256=/^sha256:([0-9a-f]{64})$/.exec(file?.digest||'')?.[1]
if(!sha256||!Number.isInteger(file.id)||file.url!==`${UPDATE_FEED}/assets/${file.id}`)return null
if(!(file.size>0&&file.size<UPDATE_LIMIT))return null
return{url:file.url,size:file.size,sha256}
}
async function sha256Hex(data){
const bytes=typeof data==='string'?new TextEncoder().encode(data):data
const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
let hex=''
for(const byte of digest)hex+=byte.toString(16).padStart(2,'0')
return hex
}
function declaredConstant(source,name){
const line=new RegExp(`^\\uFEFF?const ${name} ?= ?'([^'\\n]+)'`,'m').exec(source)
return line?line[1]:null
}
function updatePluginFolder(reported){
const path=typeof reported==='string'?reported.replace(/\\/g,'/').replace(/\/+$/,''):''
const segments=path.split('/')
const sound=/^(?:[A-Za-z]:)?\//.test(path)&&segments[segments.length-1]==='desktop-plugins'
&&!segments.includes('.')&&!segments.includes('..')&&!/[\u0000-\u001f]/.test(path)
if(!sound)throw new Error('Hermes reported an unexpected plugin folder.')
return `${path}/${ID}`
}
function releaseImageURL(raw){
let url
try{url=new URL(raw)}catch{return null}
if(url.protocol!=='https:'||url.port||url.username||url.password)return null
const path=url.pathname.toLowerCase(),repo=`/${UPDATE_REPO.toLowerCase()}/`
if(url.hostname==='github.com')return path.startsWith(`${repo}releases/download/`)||path.startsWith('/user-attachments/assets/')?url.href:null
if(url.hostname==='raw.githubusercontent.com')return path.startsWith(repo)?url.href:null
return url.hostname==='user-images.githubusercontent.com'?url.href:null
}
function decodeReferences(text){
const box=document.createElement('textarea')
box.innerHTML=String(text??'')
return box.value
}
function noteImage(src,alt){
const label=decodeReferences(alt)
const url=releaseImageURL(decodeReferences(src).trim())
const fallback=Object.assign(document.createElement('p'),{className:'claude-update-image-fallback',textContent:label||'Image unavailable'})
if(!url)return fallback
const figure=document.createElement('figure'),image=document.createElement('img')
image.alt=label
Object.assign(image,{loading:'lazy',decoding:'async',referrerPolicy:'no-referrer'})
image.dataset.updateImage=url
image.addEventListener('error',()=>figure.replaceWith(fallback),{once:true})
figure.appendChild(image)
return figure
}
function revealNoteImages(container){
for(const image of container.querySelectorAll('img[data-update-image]')){
image.src=image.dataset.updateImage
delete image.dataset.updateImage
}
}
const NOTE_IMAGE=/!\[([^\]\n]*)\]\(\s*<?([^\s<>)]+)>?(?:\s+(?:"[^"\n]*"|'[^'\n]*'))?\s*\)|<img\b((?:[^"'<>]|"[^"]*"|'[^']*')*)\/?>/gi
function imgAttribute(attributes,name){
const found=new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'<>=\`]+))`,'i').exec(attributes)
return found?found[1]??found[2]??found[3]:''
}
function renderReleaseNotes(container,body){
let list=null
const text=raw=>{
const line=raw.trim().replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/\*\*([^*]+)\*\*/g,'$1')
if(!line){list=null;return}
const item=/^[-*]\s+(.*)$/.exec(line)
if(item){
if(!list)list=container.appendChild(document.createElement('ul'))
list.appendChild(document.createElement('li')).textContent=item[1]
return
}
list=null
const heading=/^#{1,6}\s+(.*)$/.exec(line)
container.appendChild(document.createElement(heading?'h4':'p')).textContent=heading?heading[1]:line
}
for(const line of String(body??'').split(/\r?\n/)){
let from=0
for(const found of line.matchAll(NOTE_IMAGE)){
const before=line.slice(from,found.index)
if(!/^\s*[-*]\s*$/.test(before))text(before)
const[src,alt]=found[3]===undefined?[found[2],found[1]]:[imgAttribute(found[3],'src'),imgAttribute(found[3],'alt')]
container.appendChild(noteImage(src,alt))
list=null
from=found.index+found[0].length
}
text(line.slice(from))
}
}
function createSkinUpdater(storage,native=globalThis.window?.hermesDesktop,request=globalThis.fetch?.bind(globalThis)){
const capable=Boolean(native)&&typeof native.desktopPluginsRoot==='function'&&typeof native.readPluginSource==='function'&&typeof native.writeTextFile==='function'
const state={phase:'idle',target:null,releases:[],hasMore:false,page:1,progress:0,error:''}
const cache=storage?.get?.(UPDATE_CACHE_KEY,null)??null
const views=new Set(),timers=new Set(),stop=new AbortController()
let folder=null,ready=null,installing=false,fetchingMore=false,disposed=false,unwatch=()=>{}
const later=(run,ms)=>{
const timer=setTimeout(()=>{timers.delete(timer);if(!disposed)run()},ms)
timers.add(timer)
}
const yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,40))
const busy=()=>state.phase==='downloading'||state.phase==='applying'||state.phase==='awaiting-reload'
const redraw=()=>{if(!disposed)for(const view of views)view.paint()}
const enter=(phase,error='')=>{if(disposed)return;state.phase=phase;state.error=error;redraw()}
const file=name=>`${folder}/${name}`
async function read(path){
const result=await native.readPluginSource(path)
if(typeof result?.text!=='string'||result.truncated)throw new Error('The local plugin could not be read completely.')
return result.text
}
async function writeExactly(path,text,failure){
await native.writeTextFile(path,text)
if(await read(path)!==text)throw new Error(failure)
}
async function rollBack(receipt){
if(!receipt||receipt.repository!==UPDATE_REPO||!/^[0-9a-f]{64}$/.test(receipt.fromDigest||''))throw new Error('The update receipt is missing.')
const backup=await read(file(UPDATE_BACKUP_FILE))
if(await sha256Hex(backup)!==receipt.fromDigest||declaredConstant(backup,'BUILD_ID')!==receipt.fromVersion)throw new Error('The backup could not be verified.')
await writeExactly(file('plugin.js'),backup,'The restored plugin could not be verified.')
storage.remove(UPDATE_RECEIPT_KEY)
}
function rollBackAfterGrace(receipt,said){
enter('awaiting-reload')
const waited=Date.now()-receipt.startedAt
later(async()=>{
const current=storage.get(UPDATE_RECEIPT_KEY,null)
if(current?.startedAt!==receipt.startedAt||current.digest!==receipt.digest)return
try{await rollBack(current);enter('error',said.restored)}
catch{enter('error',said.kept)}
},Math.max(0,UPDATE_RELOAD_GRACE_MS-waited))
}
function initialize(){
if(!capable)return Promise.reject(new Error('This Hermes Desktop version does not support local plugin updates.'))
ready||=(async()=>{
folder=updatePluginFolder(await native.desktopPluginsRoot())
const receipt=storage.get(UPDATE_RECEIPT_KEY,null)
if(receipt?.repository!==UPDATE_REPO)return
if(receipt.targetVersion===BUILD_ID){
const running=await read(file('plugin.js')),digest=await sha256Hex(running)
if(digest===receipt.digest&&declaredConstant(running,'BUILD_ID')===BUILD_ID){
storage.remove(UPDATE_RECEIPT_KEY)
storage.set(UPDATE_DONE_KEY,{version:BUILD_ID,digest,verifiedAt:Date.now()})
enter('done')
return
}
}
if(BUILD_ID!==receipt.fromVersion&&BUILD_ID!==receipt.targetVersion){storage.remove(UPDATE_RECEIPT_KEY);return}
if(Number.isFinite(receipt.startedAt))rollBackAfterGrace(receipt,{
restored:'The interrupted update was rolled back. Click to retry.',
kept:'The update is incomplete. Its receipt and backup were kept.'
})
})().catch(error=>{ready=null;throw error})
return ready
}
async function github(url,accept){
await initialize()
if(url!==UPDATE_FEED&&!url.startsWith(`${UPDATE_FEED}?`)&&!url.startsWith(`${UPDATE_FEED}/assets/`))throw new Error('Unexpected update source.')
let signal
if(typeof AbortSignal.any==='function')signal=AbortSignal.any([stop.signal,AbortSignal.timeout(20_000)])
else{
const requestStop=new AbortController()
const forwardStop=()=>requestStop.abort(stop.signal.reason)
if(stop.signal.aborted)forwardStop()
else stop.signal.addEventListener('abort',forwardStop,{once:true})
const timeoutTimer=setTimeout(()=>{
timers.delete(timeoutTimer)
stop.signal.removeEventListener('abort',forwardStop)
requestStop.abort(new Error('The update request timed out.'))
},20_000)
timers.add(timeoutTimer)
signal=requestStop.signal
}
const response=await request(url,{
headers:{Accept:accept,'X-GitHub-Api-Version':'2022-11-28'},
credentials:'omit',referrerPolicy:'no-referrer',
signal
})
if(response.ok)return response
throw new Error(response.status===403||response.status===429?'GitHub is limiting requests for now. Try again later.':`GitHub answered ${response.status}.`)
}
async function releasePage(page){
const list=await(await github(`${UPDATE_FEED}?per_page=${UPDATE_PAGE_SIZE}&page=${page}`,'application/vnd.github+json')).json()
if(!Array.isArray(list))throw new Error('GitHub sent an unexpected release list.')
return list
}
const shown=release=>release&&!release.draft&&(UPDATE_TAKES_BETAS||(!release.prerelease&&!isBetaTag(release.tag_name)))
const newestInstallable=releases=>{
let best=null
for(const release of releases)if(releasePlugin(release)&&isNewerRelease(release.tag_name,BUILD_ID)&&(!best||isNewerRelease(release.tag_name,best.tag_name)))best=release
return best
}
async function firstPage(){
const entry={releases:await releasePage(1),checkedAt:Date.now()}
storage.set(UPDATE_CACHE_KEY,entry)
return entry
}
function accept(entry){
if(disposed||!entry)return
state.releases=entry.releases.filter(shown)
state.page=1;state.hasMore=entry.releases.length>=UPDATE_PAGE_SIZE
const best=newestInstallable(state.releases)
state.target=best
if(busy()||state.phase==='error')redraw()
else enter(best?'available':'idle')
}
async function more(){
if(disposed||fetchingMore||!state.hasMore)return
fetchingMore=true
try{
const list=await releasePage(state.page+1),known=new Set(state.releases.map(release=>release.id))
state.releases=state.releases.concat(list.filter(release=>shown(release)&&!known.has(release.id)))
state.page++;state.hasMore=list.length>=UPDATE_PAGE_SIZE
const best=newestInstallable(state.releases)
if(best&&best!==state.target&&(state.phase==='idle'||state.phase==='available')){
state.target=best
enter('available')
}else redraw()
}catch{ /* The notes already shown stay; scrolling again retries. */}
finally{fetchingMore=false}
}
async function download(plugin){
const response=await github(plugin.url,'application/octet-stream')
const reader=response.body?.getReader?.()
if(!reader)throw new Error('This Hermes version cannot stream the download.')
const chunks=[]
let received=0
for(;;){
const{done,value}=await reader.read()
if(done)break
received+=value.length
if(received>plugin.size||received>=UPDATE_LIMIT){await reader.cancel();throw new Error('The download is larger than the release says.')}
chunks.push(value)
state.progress=received / plugin.size;redraw()
}
if(received!==plugin.size)throw new Error('The download is incomplete.')
const bytes=new Uint8Array(received)
let at=0
for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length}
if(await sha256Hex(bytes)!==plugin.sha256)throw new Error('The download does not match the release checksum.')
return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
}
async function install(){
if(installing||!state.target||(state.phase!=='available'&&state.phase!=='error'))return
const release=state.target,plugin=releasePlugin(release)
if(!plugin)return
installing=true
let previous=null,receiptWritten=false,replaced=false
try{
state.progress=0;enter('downloading')
const source=await download(plugin)
if(declaredConstant(source,'ID')!==ID||declaredConstant(source,'BUILD_ID')!==release.tag_name)throw new Error('The download is not this release of Claude Skin.')
state.progress=1;redraw()
await yieldFrame()
if(disposed)return
enter('applying')
previous=await read(file('plugin.js'))
if(declaredConstant(previous,'BUILD_ID')!==BUILD_ID)throw new Error('The installed skin changed on disk. Reload it, then update.')
await writeExactly(file(UPDATE_BACKUP_FILE),previous,'The backup could not be verified.')
storage.set(UPDATE_RECEIPT_KEY,{
repository:UPDATE_REPO,fromVersion:BUILD_ID,fromDigest:await sha256Hex(previous),
targetVersion:release.tag_name,digest:plugin.sha256,startedAt:Date.now()
})
receiptWritten=true
await yieldFrame()
replaced=true
await writeExactly(file('plugin.js'),source,'The installed update could not be verified.')
if(disposed)return
enter('awaiting-reload')
later(async()=>{
if(state.phase!=='awaiting-reload')return
try{await rollBack(storage.get(UPDATE_RECEIPT_KEY,null));enter('error','Hermes did not reload the update, so the previous version was put back.')}
catch{enter('error','Hermes did not reload the update. Its receipt and backup were kept.')}
installing=false
},UPDATE_RELOAD_GRACE_MS)
}catch(error){
if(disposed)return
let message=error?.message||'The update could not be installed.'
if(replaced){
try{await rollBack(storage.get(UPDATE_RECEIPT_KEY,null))}
catch{message+=' The previous version could not be verified back in place; its receipt and backup were kept.'}
}else if(receiptWritten)storage.remove(UPDATE_RECEIPT_KEY)
installing=false
enter('error',`${message}\nClick the update button to retry.`)
}
}
function start(){
if(!capable||disposed)return()=>{}
if(cache)accept(cache)
let checkedAt=cache?.checkedAt||0,checking=false
const check=async()=>{
if(checking||disposed)return
checking=true
try{const entry=await firstPage();checkedAt=entry.checkedAt;accept(entry)}
catch{ /* Offline or rate limited: the next check tries again. */}
finally{checking=false}
}
const checkIfStale=()=>{if(Date.now()-checkedAt>=UPDATE_INTERVAL_MS)void check()}
void initialize().catch(()=>{}).then(checkIfStale)
const hourly=setInterval(check,UPDATE_INTERVAL_MS)
window.addEventListener('focus',checkIfStale);window.addEventListener('online',checkIfStale)
unwatch=()=>{clearInterval(hourly);window.removeEventListener('focus',checkIfStale);window.removeEventListener('online',checkIfStale)}
return unwatch
}
function mount(anchor){
const button=document.createElement('button'),status=document.createElement('div'),panel=document.createElement('section'),tip=document.createElement('div')
button.className='claude-update-button';button.type='button';button.dataset.claudeUpdate='true'
button.innerHTML='<span class="claude-update-title"></span><span class="claude-update-sr"></span><span class="claude-update-arrow" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10m-4-4 4 4-4 4"/></svg></span>'
status.className='claude-update-button claude-update-status';status.setAttribute('role','status');status.hidden=true
status.innerHTML='<span class="claude-update-lead" aria-hidden="true"><span class="claude-update-spinner"></span></span><span class="claude-update-status-text"></span>'
panel.className='claude-update-panel';panel.hidden=true;panel.tabIndex=0;panel.setAttribute('aria-label','Claude Skin releases')
tip.className='claude-update-tip';tip.hidden=true;tip.setAttribute('aria-hidden','true')
anchor.dataset.claudeUpdateAnchor='true';anchor.append(button,status);document.body.append(panel,tip)
let tipTimer,drawnPhase,drawnReleases,drawnError,drawnTipError,open=false
const place=()=>{
if(!open)return
const strip=button.getBoundingClientRect(),width=Math.min(320,innerWidth-24)
panel.style.width=`${width}px`;panel.style.maxHeight=`${Math.max(80,Math.min(320,strip.top-24))}px`
panel.style.left=`${Math.max(12,Math.min(strip.left,innerWidth-width-12))}px`
panel.style.top=`${Math.max(12,strip.top-panel.getBoundingClientRect().height-8)}px`
}
const hideTip=()=>{clearTimeout(tipTimer);tip.hidden=true}
const showTip=()=>{
hideTip()
tipTimer=setTimeout(()=>{
if(open||button.hidden||!button.isConnected||!button.checkVisibility())return
tip.hidden=false
const strip=button.getBoundingClientRect(),box=tip.getBoundingClientRect()
tip.style.left=`${Math.round(Math.max(8,Math.min(innerWidth-box.width-8,strip.left+strip.width / 2-box.width / 2)))}px`
tip.style.top=`${Math.round(Math.max(8,strip.top-box.height-4))}px`
},300)
}
const close=()=>{open=false;panel.hidden=true;button.setAttribute('aria-expanded','false')}
const openNotes=()=>{
if((state.phase!=='available'&&state.phase!=='error')||!button.checkVisibility())return
hideTip();open=true;panel.hidden=false;button.setAttribute('aria-expanded','true')
revealNoteImages(panel);place();panel.focus({preventScroll:true})
}
button.addEventListener('pointerenter',showTip);button.addEventListener('pointerleave',hideTip)
button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))showTip()});button.addEventListener('blur',hideTip)
button.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation();openNotes()})
const outside=event=>{if(!anchor.contains(event.target)&&!panel.contains(event.target))close()}
const escape=event=>{if(event.key==='Escape'){hideTip();if(open){close();if(button.isConnected)button.focus()}}}
button.addEventListener('pointerdown',event=>{event.stopPropagation();hideTip()})
button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();hideTip();close();void install()})
panel.addEventListener('scroll',()=>{if(panel.scrollTop+panel.clientHeight>=panel.scrollHeight-40)void more()})
window.addEventListener('resize',place);document.addEventListener('scroll',place,true);document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
const panelSize=new ResizeObserver(place)
panelSize.observe(panel)
const view={paint(){
const phase=state.phase,tag=state.target?.tag_name||''
const working=busy(),offered=phase==='available'||phase==='error'
if(anchor.hasAttribute('data-claude-update-visible')!==(working||offered))anchor.toggleAttribute('data-claude-update-visible',working||offered)
if(button.hidden!==!offered)button.hidden=!offered
if(status.hidden!==!working)status.hidden=!working
if(!offered){close();hideTip()}
if(drawnPhase!==phase||button.dataset.version!==tag||drawnTipError!==state.error){
drawnPhase=phase;button.dataset.phase=phase;status.dataset.phase=phase;button.dataset.version=tag;drawnTipError=state.error
const failed=phase==='error'
const reason=failed?state.error.split('\n')[0].trim():''
button.querySelector('.claude-update-title').textContent=failed?'Retry update':'Update available'
button.querySelector('.claude-update-sr').textContent=(failed?' The last update didn’t complete. ':' ')+tag+(reason?`. ${reason}`:'')
tip.textContent=(failed?'Update didn’t complete':'Update available')+(tag?` · ${tag}`:'')+(reason?` · ${reason}`:'')
tip.toggleAttribute('data-wrap',Boolean(reason))
status.lastChild.textContent=phase==='downloading'?'Downloading update...':'Installing update...'
}
if(drawnReleases!==state.releases||drawnError!==state.error){
drawnReleases=state.releases;drawnError=state.error
const scrolled=panel.scrollTop
panel.replaceChildren()
if(state.error){const error=panel.appendChild(document.createElement('p'));error.className='claude-update-error';error.textContent=state.error}
for(const release of state.releases){
const article=panel.appendChild(document.createElement('article')),header=article.appendChild(document.createElement('header'))
article.className='claude-update-release'
header.appendChild(document.createElement('strong')).textContent=release.tag_name
if(release.tag_name===state.target?.tag_name){const badge=header.appendChild(document.createElement('span'));badge.className='claude-update-tag';badge.textContent='Available'}
const published=new Date(release.published_at)
if(Number.isFinite(published.getTime()))header.appendChild(document.createElement('time')).textContent=published.toLocaleDateString(typeof skinIntlLocale==='function'?skinIntlLocale():'en',{month:'short',day:'numeric'})
if(release.name&&release.name!==release.tag_name)article.appendChild(document.createElement('h3')).textContent=release.name
renderReleaseNotes(article,release.body)
}
if(open)revealNoteImages(panel)
panel.scrollTop=scrolled;place()
}
}}
views.add(view);view.paint()
return()=>{
views.delete(view);close();hideTip();panelSize.disconnect()
panel.remove();tip.remove();button.remove();status.remove()
delete anchor.dataset.claudeUpdateAnchor;anchor.removeAttribute('data-claude-update-visible')
window.removeEventListener('resize',place);document.removeEventListener('scroll',place,true)
document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)
}
}
return{
capable,state,cache,initialize,firstPage,accept,more,install,mount,start,
dispose(){disposed=true;unwatch();stop.abort();for(const timer of timers)clearTimeout(timer);timers.clear()}
}
}
// END GENERATED UPDATE RUNTIME

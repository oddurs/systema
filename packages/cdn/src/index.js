/**
 * @systema/cdn
 *
 * Single-file ESM entry point that registers all Systema components and icons
 * as custom elements. Import this module in a browser to activate the full
 * component library with no additional setup.
 *
 * Usage via import map:
 *
 *   <script type="importmap">
 *     { "imports": { "@systema/cdn": "https://esm.sh/@systema/cdn@latest" } }
 *   </script>
 *   <script type="module">import '@systema/cdn'</script>
 *
 * Or directly (esm.sh resolves all deps automatically):
 *
 *   <script type="module">
 *     import 'https://esm.sh/@systema/cdn@latest'
 *   </script>
 */

// Register all components
export * from '@systema/components';

// Register all icons
export * from '@systema/icons';

#!/usr/bin/env node
import { Command } from 'commander';
import { runInit } from './commands/init.js';
import { runAdd } from './commands/add.js';
import { runTheme } from './commands/theme.js';
import { runTokensBuild } from './commands/tokens.js';

const program = new Command();

program
  .name('systema')
  .description('CLI for the Systema design system')
  .version('0.0.1');

// ── systema init ────────────────────────────────────────────────────────────
program
  .command('init')
  .description(
    'Initialize Systema in your project — adds dependencies and creates a setup file'
  )
  .action(async () => {
    await runInit({ cwd: process.cwd() });
  });

// ── systema add <component...> ───────────────────────────────────────────────
program
  .command('add [components...]')
  .description('Copy component source files from the Systema registry into your project')
  .option(
    '--dir <dir>',
    'Output directory for copied components',
    'src/components/systema'
  )
  .option('--no-styles', 'Skip CSS files')
  .option('--all', 'Add all available components')
  .action(async (components: string[], opts: { dir: string; styles: boolean; all: boolean }) => {
    await runAdd(components, {
      cwd: process.cwd(),
      dir: opts.dir,
      styles: opts.styles,
      all: opts.all,
    });
  });

// ── systema theme ────────────────────────────────────────────────────────────
program
  .command('theme')
  .description('Generate a custom theme CSS file with OKLCH colors')
  .option('--primary <color>', 'Primary hue (0-360) or full oklch() value', '260')
  .option('--neutral <color>', 'Neutral hue (0-360) or full oklch() value', '260')
  .option('--radius <value>', 'Base border-radius (CSS length)', '0.375rem')
  .option('--output <file>', 'Output file path', 'systema-theme.css')
  .action((opts: { primary: string; neutral: string; radius: string; output: string }) => {
    runTheme({ ...opts, cwd: process.cwd() });
  });

// ── systema tokens ───────────────────────────────────────────────────────────
const tokens = program
  .command('tokens')
  .description('Design token utilities');

tokens
  .command('build')
  .description('Build design tokens via style-dictionary')
  .option('--config <file>', 'Path to style-dictionary config', 'sd.config.js')
  .action((opts: { config: string }) => {
    runTokensBuild({ cwd: process.cwd(), config: opts.config });
  });

program.parse();

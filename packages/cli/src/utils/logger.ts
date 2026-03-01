import pc from 'picocolors';

export const logger = {
  info(msg: string) {
    console.log(pc.cyan('  info') + '  ' + msg);
  },
  success(msg: string) {
    console.log(pc.green('  ok  ') + '  ' + msg);
  },
  warn(msg: string) {
    console.log(pc.yellow('  warn') + '  ' + msg);
  },
  error(msg: string) {
    console.error(pc.red(' error') + '  ' + msg);
  },
  step(msg: string) {
    console.log(pc.bold(pc.blue('  -->  ')) + msg);
  },
  break() {
    console.log('');
  },
};

/**
 * The ads.txt body for an AdSense publisher id ("ca-pub-<16 digits>").
 * The file names the account as "pub-<digits>" without the "ca-" prefix;
 * f08c47fec0942fa0 is Google's certification authority id, the same on every
 * AdSense ads.txt line.
 */
export function adsTxt(adsenseClient: string): string {
  const pub = adsenseClient.replace(/^ca-/, "");
  return `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`;
}

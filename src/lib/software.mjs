// A pop-up is eligible only after Jan confirms the specific read/write claim.
export const software = {
  Home: ['ServiceTitan','Housecall Pro','Jobber','QuickBooks','Google','HubSpot','Gusto','Stripe'],
  Sales: ['ServiceTitan','Housecall Pro','Jobber','HubSpot','GoHighLevel','CallRail'],
  Marketing: ['Google Business Profile','Google Ads','Meta','Mailchimp','Yelp'],
  Operations: ['ServiceTitan','Housecall Pro','Jobber','Samsara','Verizon Connect','CompanyCam'],
  Finance: ['QuickBooks','Xero','Stripe','Square','BILL'],
  'Human Resources': ['Gusto','ADP','Paychex','Indeed','ZipRecruiter']
};
export const confirmedPopups = new Set();

// Sources are the vendors' own sites or the media packages linked from them.
// The brand notes in the client brief assign publication clearance to counsel.
export const softwareMarks = {
  ServiceTitan: { file: 'servicetitan.svg', symbol: true, source: 'https://brand.servicetitan.com/core-product/logos' },
  'Housecall Pro': { file: 'housecall-pro.svg', source: 'https://www.housecallpro.com' },
  Jobber: { file: 'jobber.png', symbol: true, source: 'https://www.getjobber.com/press/' },
  QuickBooks: { file: 'quickbooks.svg', symbol: true, source: 'https://mailchimp.com/about/brand-assets/' },
  Google: { file: 'google.png', source: 'https://about.google/brand-resource-center/brand-elements/' },
  HubSpot: { file: 'hubspot.png', symbol: true, source: 'https://www.hubspot.com/style-guide' },
  Gusto: { file: 'gusto.svg', source: 'https://gusto.com/about/press' },
  Stripe: { file: 'stripe.svg', source: 'https://stripe.com/newsroom/brand-assets' },
  GoHighLevel: { file: 'highlevel.png', dark: true, source: 'https://marketing.gohighlevel.com/brandkit' },
  CallRail: { file: 'callrail.png', symbol: true, source: 'https://www.callrail.com/news' },
  'Google Business Profile': { file: 'google-business-profile.png', symbol: true, source: 'https://business.google.com/en-all/business-profile/' },
  'Google Ads': { file: 'google-ads.svg', symbol: true, source: 'https://ads.google.com/home/' },
  Meta: { file: 'meta.svg', source: 'https://www.meta.com/brand/resources/meta/company-brand/' },
  Mailchimp: { file: 'mailchimp.svg', symbol: true, source: 'https://mailchimp.com/about/brand-assets/' },
  Yelp: { file: 'yelp.svg', source: 'https://www.yelp.com/brand' },
  Samsara: { file: 'samsara.svg', link: 'https://www.samsara.com/', attribution: 'Samsara and the Samsara logo are trademarks of Samsara Inc.', source: 'https://www.samsara.com/company/news' },
  'Verizon Connect': { file: 'verizon-connect.svg', source: 'https://www.verizonconnect.com' },
  CompanyCam: { file: 'companycam.png', source: 'https://companycam.com/press' },
  Xero: { file: 'xero.svg', source: 'https://www.xero.com/us/media/' },
  Square: { file: 'square.svg', source: 'https://squareup.com/us/en/press/logo' },
  BILL: { file: 'bill.svg', source: 'https://www.bill.com/newsroom' },
  ADP: { file: 'adp.svg', source: 'https://mediacenter.adp.com/media-resources' },
  Paychex: { file: 'paychex.svg', link: 'https://www.paychex.com/', source: 'https://www.paychex.com/newsroom' },
  Indeed: { file: 'indeed.svg', source: 'https://www.indeed.com/news/media-kit' },
  ZipRecruiter: { file: 'ziprecruiter.png', source: 'https://www.ziprecruiter.com/press' }
};

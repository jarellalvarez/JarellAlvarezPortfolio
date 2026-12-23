// Use the original regional requisition, even when titles repeat across locations.
export const postings = {
  braze: {
    company: 'Braze', role: 'Senior Product Designer, Data',
    url: 'https://job-boards.greenhouse.io/braze/jobs/8211012'
  },
  linear: {
    company: 'Linear', role: 'Senior / Staff Product Designer',
    url: 'https://jobs.ashbyhq.com/linear/a264869e-f058-487c-ab7f-9b77dffa427c/'
  },
  tailscale: {
    company: 'Tailscale', role: 'Product Designer, Aperture',
    url: 'https://job-boards.greenhouse.io/tailscale/jobs/4764951005'
  },
  makersights: {
    company: 'MakerSights', role: 'Product Designer',
    url: 'https://ca.linkedin.com/jobs/view/product-designer-at-makersights-4501406799'
  }
};

export const profileTitle = ({company,role}) => role+' at '+company+' · Jarell Alvarez';

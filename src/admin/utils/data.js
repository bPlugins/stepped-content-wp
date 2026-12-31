import { __ } from '@wordpress/i18n';

import { gutenbergTabIcon } from './icons';

// Bundled with the plugin, so the dashboard loads no image from another server
import logo from '../images/icon.png';
import thumbnail from '../images/thumbnail.png';

const slug = 'stepped-content';

export const dashboardInfo = (info) => {
	const { version, startUrl, adminUrl = '', currentUser = null, deleteDataOnUninstall = false, uninstallNonce = '' } = info;

	return {
		name: 'Stepped Content',
		displayName: `Stepped Content - ${__('Organize Content into Step-by-Step Format', 'stepped-content')}`,
		description: __('A powerful Gutenberg plugin for WordPress, revolutionizes content presentation. Seamlessly organize your information into interactive steps or tabs.', 'stepped-content'),
		slug,
		version,
		// The free plugin has no premium code
		isPremium: false,
		adminUrl,
		currentUser,
		displayOurPlugins: true,
		media: {
			logo,
			thumbnail,
			video: '',
			isYoutube: true
		},
		pages: {
			org: `https://wordpress.org/plugins/${slug}/`,
			// landing: `https://bplugins.com/products/${slug}/`,
			// docs: `https://bplugins.com/docs/${slug}/`,
			pricing: `https://bplugins.com/products/${slug}/pricing/`,
		},
		freemius: {
			product_id: 15887,
			plan_id: 26468,
			public_key: 'pk_1ed890cdff6977232e0948f5f2ea8'
		},
		startButton: {
			label: __('Start Now', 'stepped-content'),
			url: startUrl
		},
		// Settings page: the saved value and the nonce of its AJAX save
		deleteDataOnUninstall,
		uninstallNonce
	}
}

export const welcomeInfo = (adminUrl) => ({
	keywords: [__('Steps', 'stepped-content'), __('Tabs', 'stepped-content'), __('Navigation', 'stepped-content'), __('Customization', 'stepped-content')],
	keywordsLabel: __('Features', 'stepped-content'),
	gettingStarted: {
		tabs: [
			{
				key: 'gutenberg',
				label: __('Gutenberg', 'stepped-content'),
				icon: gutenbergTabIcon,
				steps: [
					{
						num: 1,
						title: __('Add the Stepped Content Block', 'stepped-content'),
						body: __('Open the block editor on any page or post. Click the <strong>+</strong> icon in the top-left corner or type <strong>/Stepped Content</strong> to find and insert the Stepped Content block.', 'stepped-content'),
						link: { url: `${adminUrl}post-new.php?post_type=page`, label: __('Open Editor', 'stepped-content') }
					},
					{
						num: 2,
						title: __('Add Steps & Content', 'stepped-content'),
						body: __('Click the <strong>Add New Step</strong> button inside the block to add steps. Customize each step\'s background (image or color), title, and content settings.', 'stepped-content')
					},
					{
						num: 3,
						title: __('Configure Steps & Publish', 'stepped-content'),
						body: __('Select the parent block to set the height, the navbar, menu and button colors and the steps background in the sidebar. Publish when ready.', 'stepped-content')
					}
				]
			}
		]
	},
	changelogs: [
		{
			version: '1.1.2 - 31 Dec 2026',
			type: 'fix',
			list: [
				'<strong>Fix:</strong> Block colours and background images can no longer add CSS rules to the page (security).',
				'<strong>Fix:</strong> Feature Comparison and Our Plugins texts can be translated.',
				'<strong>Fix:</strong> The dashboard\'s data and the editor\'s pricing link are encoded safely (security hardening).',
				'<strong>Fix:</strong> Our Plugins and the pricing link use full admin addresses.',
				'<strong>Update:</strong> Rebuilt on the current bpl-tools 3.2.1 release (commit 0d99103), with its security and editor fixes.',
				'<strong>Update:</strong> Removed unused Feature Comparison and Pro card styles.',
				'<strong>Update:</strong> Each release\'s GitHub tag holds the full source with a package-lock.json, and the build steps in the readme work as written.'
			]
		},
		{
			version: '1.1.1 - 30 Dec 2026',
			type: 'fix',
			list: [
				'<strong>Fix:</strong> Text typed into a step can no longer turn into HTML on the page (security fix).',
				'<strong>Fix:</strong> Code and preformatted blocks inside a step keep their line breaks.',
				'<strong>Update:</strong> Front-end CSS classes now start with "stp" (for example stpPrevBtn, stpRunning); update any custom CSS written for the old names.',
				'<strong>Update:</strong> The editor\'s Pro notices use a new icon, and Feature Comparison no longer tags rows as "Pro only".',
				'<strong>Update:</strong> New dashboard thumbnail.',
				'<strong>Update:</strong> Deleting the plugin also removes the usage-tracking opt-in data stored on the site.',
				'<strong>Update:</strong> The translation template lists only strings the plugin shows.',
				'<strong>Update:</strong> The readme names the right zip file and lists api.freemius.com.',
				'<strong>Update:</strong> Shared components updated to bpl-tools 3.2.1 and Freemius Lite 2.3.5.'
			]
		},
		{
			version: '1.1.0 - 14 Dec 2026',
			type: 'new',
			list: [
				'<strong>New:</strong> Settings page with a "Delete data on uninstall" option, off by default.',
				'<strong>Fix:</strong> Block colour, height and background values are checked before they reach the page.',
				'<strong>Fix:</strong> The Done button link accepts only safe link types.',
				'<strong>Fix:</strong> Free and Pro can now be active at the same time: the free plugin pauses while Pro is active.',
				'<strong>Fix:</strong> Step background images with & in the URL load again.',
				'<strong>Fix:</strong> The block no longer changes the Dashicons font on the whole page.',
				'<strong>Fix:</strong> Dashboard scripts and editor styles load only where they are needed.',
				'<strong>Update:</strong> The dashboard no longer contacts outside servers.',
				'<strong>Update:</strong> All settings are kept in one option; old settings move in automatically.',
				'<strong>Update:</strong> Clearer readme and Pro wording, with the external services and source code listed.',
				'<strong>Update:</strong> Removed the empty English (en_US) language files.',
				'<strong>Update:</strong> Tested up to WordPress 7.2.'
			]
		},
		{
			version: '1.0.10 - 02 Dec 2026',
			type: 'update',
			list: [
				'<strong>Improvement:</strong> Admin dashboard and plugin page links updated.',
				'<strong>Improvement:</strong> Fix minor issues.'
			]
		},
		{
			version: '1.0.9 - 17 Nov 2026',
			type: 'new',
			list: [
				'<strong>Improvement:</strong> Fix minor issues.'
			]
		},
		{
			version: '1.0.8 - 11 Oct 2026',
			type: 'fix',
			list: [
				'Fix: Editor not switching step content when a step is selected from the menu.',
				'Fix: Newly added step staying visible after switching to another step in the editor.',
				'Fix: Blank step content after inserting the block or deleting the first step in the editor.'
			]
		},
		{
			version: '1.0.7 - 13 Jun 2026',
			type: 'update',
			list: [
				'Update: SDK',
				'Update: Performance Improvement'
			]
		},
		{
			version: '1.0.6 - 04 Mar 2026',
			type: 'update',
			list: [
				'Update: Admin Dashboard - Improved UI with better navigation and clearer feature organization.'
			]
		},
		{
			version: '1.0.5 - 30 Nov 2025',
			type: 'new',
			list: [
				'Add Admin Dashboard.',
				'Performance Improvement.'
			]
		},
		{
			version: '1.0.4 - 27 Jan 2025',
			type: 'update',
			list: [
				'Update SDK.'
			]
		},
		{
			version: '1.0.3 - 04 Jul 2024',
			type: 'fix',
			list: [
				'Fix the title visible issue.'
			]
		},
		{
			version: '1.0.2 - 29 Jun 2024',
			type: 'update',
			list: [
				'Upgrade for multiple features.'
			]
		}
	],
	changelogsLimit: 5,
	changelogsReadMoreLabel: __('View More Changelogs', 'stepped-content')
})

// Each demo opens on the demo site in a new tab (bpl-tools Demos); the dashboard itself loads nothing from it.
// Demos of Pro features say so in the title.
export const demoInfo = {
	allInOneLabel: __('See All Demos', 'stepped-content'),
	// allInOneLink: '',
	demos: [
		{
			icon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' id='layout-text-window-reverse'><path d='M13 6.5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h5a.5.5 0 0 0 .5-.5m0 3a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h5a.5.5 0 0 0 .5-.5m-.5 2.5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1z'/><path d='M14 0a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zM2 1a1 1 0 0 0-1 1v1h14V2a1 1 0 0 0-1-1zM1 4v10a1 1 0 0 0 1 1h2V4zm4 0v11h9a1 1 0 0 0 1-1V4z'/></svg>`,
			title: __('Default View', 'stepped-content'),
			url: 'https://bblockswp.com/demo/stepped-content-default-view/'
		},
		{
			icon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M512 256c0 .9 0 1.8 0 2.7c-.4 36.5-33.6 61.3-70.1 61.3H344c-26.5 0-48 21.5-48 48c0 3.4 .4 6.7 1 9.9c2.1 10.2 6.5 20 10.8 29.9c6.1 13.8 12.1 27.5 12.1 42c0 31.8-21.6 60.7-53.4 62c-3.5 .1-7 .2-10.6 .2C114.6 512 0 397.4 0 256S114.6 0 256 0S512 114.6 512 256zM128 288a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm0-96a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM288 96a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm96 96a32 32 0 1 0 0-64 32 32 0 1 0 0 64z'/></svg>`,
			title: __('Customization', 'stepped-content'),
			url: 'https://bblockswp.com/demo/stepped-content-customization/'
		},
		{
			icon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' id='layout-sidebar-inset'><path d='M14 2a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM2 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2z'/><path d='M3 4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z'/></svg>`,
			title: __('Without Navbar (Pro)', 'stepped-content'),
			url: 'https://bblockswp.com/demo/stepped-content-without-navbar/'
		},
		{
			icon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M64 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zM64 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zm48-208a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z'/></svg>`,
			title: __('List Range Sidebar (Pro)', 'stepped-content'),
			url: 'https://bblockswp.com/demo/stepped-content-list-range-sidebar/'
		},
		{
			icon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' id='code'><path d='M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8z'/></svg>`,
			title: __('Icon in Back and Next button (Pro)', 'stepped-content'),
			url: 'https://bblockswp.com/demo/stepped-content-icon-in-back-and-next-button/'
		}
	]
}

export const settingsInfo = {
	ajaxAction: 'steppedContentSaveUninstallOption',
	cleanupItems: [
		__('Plugin settings saved on this page', 'stepped-content'),
		__('Settings left by earlier versions of the plugin', 'stepped-content')
	]
}

export const pricingInfo = {
	logo, // Optional
	pluginId: 15887,
	planId: 26468,
	licenses: [
		1,
		3,
		null
	],
	button: {
		label: __('Buy Now ➜', 'stepped-content')
	},
	featured: {
		selected: 3, // choose from licenses item
		text: __('Best Value', 'stepped-content')
	}
}

/**
 * Stepped Content's plans, prices and features for the Pricing and Feature Comparison pages.
 * Bundled with the plugin (plan IDs and prices from bPlugins' product data for product 15887 on 14 Dec 2026), so
 * those pages request nothing from another server. The feature lists follow readme.txt ("Key Features – Free
 * Version" and "Pro Version"): Pro lists everything the free plugin does plus its own features. Update it here
 * when the plans or prices change; the checkout always shows the current price.
 */
const freeFeatures = [
	{ title: __('Show the remaining duration needed to finish reading the content', 'stepped-content') },
	{ title: __('Set a custom height for the step content', 'stepped-content') },
	{ title: __('Customize the navbar with a custom title and colors', 'stepped-content') },
	{ title: __('Apply different colors to the sidebar menu', 'stepped-content') },
	{ title: __('Change the text color and background for each step', 'stepped-content') },
	{ title: __('Show or hide the step title, or set a custom title instead of the default', 'stepped-content') },
	{ title: __('Set custom colors for the Back, Next, and Done buttons', 'stepped-content') }
];

export const productInfo = {
	id: 15887,
	plans: [
		{
			id: 26467,
			name: 'free',
			title: 'Free',
			description: null,
			features: freeFeatures
		},
		{
			id: 26468,
			name: 'pro',
			title: 'Pro',
			description: null,
			pricing: [
				{ licenses: 1, annual: 19.99, lifetime: 59.99 },
				{ licenses: 3, annual: 39.99, lifetime: 119.99 },
				{ licenses: null, annual: 129.99, lifetime: 389.99 }
			],
			features: [
				...freeFeatures,
				{ title: __('Show or hide the top navigation bar', 'stepped-content') },
				{ title: __('Change the sidebar theme for better appearance', 'stepped-content') },
				{ title: __('Customize the Back button with an icon, the previous step title, or custom text', 'stepped-content') },
				{ title: __('Customize the Next button with an icon, the next step title, or custom text', 'stepped-content') },
				{ title: __('Set custom text for the Done button', 'stepped-content') },
				{ title: __('Change the tab in which the Done button link opens', 'stepped-content') }
			]
		}
	]
};

import { Outlet, Link, useLocation } from 'react-router-dom';
import { __ } from '@wordpress/i18n';

import Header from '../../../../bpl-tools/Admin/Header';
import BFCMBanner from '../../../../bpl-tools/Admin/BFCMBanner';

const navigation = [
	{ name: __('Welcome', 'stepped-content'), href: '/welcome' },
	{ name: __('Demos', 'stepped-content'), href: '/demos' },
	{ name: __('Pricing', 'stepped-content'), href: '/pricing' },
	{ name: __('Feature Comparison', 'stepped-content'), href: '/feature-comparison' }
];

const Layout = (props) => {
	const location = useLocation();
	const { bfcmBanner, isPremium, isBFCMDismissed, dismissNonce } = props;

	const handleDismiss = () => {
		if (dismissNonce && window.ajaxurl) {
			const data = new FormData();
			data.append('action', 'stp_dismiss_bfcm_banner');
			data.append('nonce', dismissNonce);
			fetch(window.ajaxurl, {
				method: 'POST',
				body: data,
			}).catch(() => {
				// ignore network error
			});
		}
	};

	return <div className='bPlDashboard'>
		{bfcmBanner && (
			<BFCMBanner
				{...bfcmBanner}
				isPremium={isPremium}
				isDismissed={isBFCMDismissed}
				onDismiss={handleDismiss}
			/>
		)}

		<Header {...props}>
			<nav className='bPlDashboardNav'>
				{navigation
					?.map((item, index) => <Link
						key={index}
						to={item.href}
						className={`navLink ${location.pathname === item.href ? 'active' : ''}`}
					>
						{item.name}
					</Link>)}
			</nav>
		</Header>

		<main className='bPlDashboardMain'>
			<Outlet />
		</main>
	</div>
}
export default Layout;
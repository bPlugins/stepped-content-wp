// Stepped Content's copy of bpl-tools v3.2.1 (0d99103) Admin/FeatureCompare without the "Pro only" row tag: the table's
// Free and Pro columns already show which plan has each feature, so the free plugin marks no row as locked.
// Its strings carry this plugin's text domain (the bpl-tools babel plugin only adds it to files inside bpl-tools).
import { useEffect, useState } from 'react';
import { __, _n, sprintf } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';

import Button from '../../../../bpl-tools/Components/Button/Button';
import SafeHTML from '../../../../bpl-tools/Components/SafeHTML/SafeHTML';
import { checkoutLinkProps } from '../../../../bpl-tools/Admin/utils/checkout';
import './FeatureCompare.scss';

import { checkCircleIcon, closeIcon, searchIcon } from '../../../../bpl-tools/Admin/utils/icons';

// The plans to compare, each with a features list: a plan may come without features, and the
// product without plans.
const getVisiblePlans = (product, planNames) => (Array.isArray(product?.plans) ? product.plans : [])
	.filter(p => planNames.includes(p?.name))
	.map(p => ({ ...p, features: Array.isArray(p.features) ? p.features : [] }));

/**
 * Free vs Pro feature comparison table for plan data the plugin bundles (it requests nothing):
 * plan price cards, a searchable feature breakdown table, and a Pro CTA banner.
 *
 * @param {object}	props.product				- The product's plan data, the same shape api.bplugins.com/wp-json/bpl/v1/products/{id} returns: {id, plans: [{id, name, title, description, pricing, features: [{title}]}]}
 *
 * @param {string[]} props.plans				- Plan names to compare, e.g. ['free', 'pro']
 * @param {object}	props.freemius				- {product_id} — spread from dashboardInfo via props. Buy buttons open the Freemius hosted checkout in a new tab
 * @param {object}	[props.hero]				- Override hero: {eyebrow?, title?, description?}
 * @param {object}	[props.ctaBanner]			- Override CTA banner: {title?, description?, ctaLabel?}
 * @param {object}	[props.planDescriptions]	- Override plan taglines: {free?, pro?}
 */
const FeatureCompare = ({ plans: planNames = ['free', 'pro'], freemius, hero: heroProp, ctaBanner: ctaBannerProp, planDescriptions, product = {} }) => {
	const { product_id } = freemius || {};

	const [cycles, setCycles] = useState([]);
	const [cycle, setCycle] = useState('');
	const [query, setQuery] = useState('');

	useEffect(() => {
		if (!product?.id) return;
		const visiblePlans = getVisiblePlans(product, planNames);
		const proPlan = visiblePlans.find(p => p.name !== 'free') || visiblePlans[0] || {};
		const singlePrices = proPlan?.pricing?.[0];

		if (singlePrices && typeof singlePrices === 'object') {
			const c = [];
			if (null != singlePrices.monthly) c.push({ name: 'monthly', label: __('Monthly', 'stepped-content'), short: __('/mo · billed monthly', 'stepped-content') });
			if (null != singlePrices.annual) c.push({ name: 'annual', label: __('Yearly', 'stepped-content'), short: __('/yr · billed yearly', 'stepped-content'), isDefault: true });
			if (null != singlePrices.lifetime) c.push({ name: 'lifetime', label: __('Lifetime', 'stepped-content'), short: __('one-time', 'stepped-content') });
			setCycles(c);
			setCycle(c.find(cc => cc.isDefault)?.name || c[0]?.name || '');
		} else {
			setCycles([]);
			setCycle('');
		}
	}, [product]);

	if (!product?.id) return null;

	const visiblePlans = getVisiblePlans(product, planNames);
	const paidPlans = visiblePlans.filter(p => p.name !== 'free');
	const proPlan = paidPlans[0];

	const baseFeatures = visiblePlans[visiblePlans.length - 1]?.features || [];
	const features = baseFeatures.map(bf => {
		const presentIn = visiblePlans
			.filter(p => p.features.some(f => f.title === bf.title))
			.map(p => p.id);
		return { ...bf, plans: presentIn };
	});
	visiblePlans.forEach(p => {
		p.features.forEach(f => {
			if (!features.some(x => x.title === f.title)) {
				features.push({ ...f, plans: [p.id] });
			}
		});
	});

	// Pro includes everything in Free: a feature listed only in the free plan's data is ticked in
	// every paid column too, not shown as "Not included".
	const freePlan = visiblePlans.find(p => p.name === 'free');
	if (freePlan) {
		const paidPlanIds = visiblePlans.filter(p => p !== freePlan).map(p => p.id);
		features.forEach(f => {
			if (f.plans.includes(freePlan.id)) {
				f.plans = [...new Set([...f.plans, ...paidPlanIds])];
			}
		});
	}
	features.sort((a, b) => {
		const aInFree = freePlan ? a.plans?.includes(freePlan.id) : false;
		const bInFree = freePlan ? b.plans?.includes(freePlan.id) : false;
		if (aInFree === bInFree) return 0;
		return aInFree ? -1 : 1;
	});

	let annualSavingsPct = 0;
	const samplePricing = proPlan?.pricing?.find(p => parseInt(p.licenses) === 1);
	if (samplePricing?.monthly && samplePricing?.annual) {
		const full = parseFloat(samplePricing.monthly) * 12;
		const annual = parseFloat(samplePricing.annual);
		if (full > 0) annualSavingsPct = Math.round(((full - annual) / full) * 100);
	}

	// Exclusive to Pro: in the Pro plan and not in the free one, however many paid plans have it
	const isProOnlyFeature = f => freePlan ? (!!proPlan && f.plans.includes(proPlan.id) && !f.plans.includes(freePlan.id)) : (!!proPlan && f.plans.length === 1 && f.plans[0] === proPlan.id);
	const proOnlyCount = features.filter(isProOnlyFeature).length;

	const q = query.trim().toLowerCase();
	const filteredFeatures = q ? features.filter(f => String(f.title ?? '').replace(/<[^>]+>/g, '').toLowerCase().includes(q)) : features;

	const hero = {
		eyebrow: heroProp?.eyebrow ?? __('Compare', 'stepped-content'),
		title: heroProp?.title ?? __('Free vs Pro at a glance', 'stepped-content'),
	};

	const ctaBanner = {
		title: ctaBannerProp?.title ?? __('Want the Pro features?', 'stepped-content'),
		description: ctaBannerProp?.description ?? __('Upgrade to Pro for the features marked Pro and priority support, backed by a 14-day money-back guarantee.', 'stepped-content'),
		ctaLabel: ctaBannerProp?.ctaLabel ?? __('Get Pro now →', 'stepped-content'),
	};

	const currentCycle = cycles.find(c => c.name === cycle);

	return <div className='bPlDashboardFeatureCompare'>
		<header className='fcHero'>
			<span className='fcEyebrow'>{hero.eyebrow}</span>
			<h1>{hero.title}</h1>
			<p>
				{heroProp?.description
					? heroProp.description
					: <>{__('See what Pro adds to the free plugin.', 'stepped-content')}{' '}{createInterpolateElement(
						sprintf(
							/* translators: %d: Number of Pro-only features. */
							_n('<strong>%d</strong> feature is exclusive to Pro.', '<strong>%d</strong> features are exclusive to Pro.', proOnlyCount, 'stepped-content'),
							proOnlyCount
						),
						{ strong: <strong /> }
					)}</>
				}
			</p>
		</header>

		{cycles.length > 1 && <div className='fcCycleWrap'>
			<div className='fcCycle' role='tablist'>
				{cycles.map(c => (
					<button
						key={c.name}
						type='button'
						role='tab'
						aria-selected={c.name === cycle}
						className={c.name === cycle ? 'isActive' : ''}
						onClick={() => setCycle(c.name)}
					>
						{c.label}
						{c.name === 'annual' && annualSavingsPct > 0 && <span className='fcSave'>{sprintf(
							/* translators: %d: Annual savings percentage. */
							__('Save %d%%', 'stepped-content'),
							annualSavingsPct
						)}</span>}
					</button>
				))}
			</div>
		</div>}

		<div className='fcPlans'>
			{visiblePlans.map(plan => {
				const isFree = plan.name === 'free';
				const price = Array.isArray(plan.pricing) ? plan.pricing.find(p => parseInt(p.licenses) === 1)?.[cycle] : undefined;
				const cycleText = currentCycle?.short || '';
				const freeDesc = planDescriptions?.free ?? __('Free forever — all the essentials to get started.', 'stepped-content');
				const proDesc = planDescriptions?.pro ?? __('Everything in Free, plus advanced features and priority support.', 'stepped-content');

				return <div key={plan.id} className={`fcPlan fcPlan${plan.name.charAt(0).toUpperCase() + plan.name.slice(1)}`}>
					<div className='fcPlanHead'>
						<div className='fcPlanTag'>{plan.title}</div>
						<h3>{plan.title}</h3>
						<p>{isFree ? freeDesc : proDesc}</p>
					</div>

					<div className='fcPlanPrice'>
						<span className='fcCurr'>$</span>
						<span className='fcAmt'>{isFree ? '0' : (price || '—')}</span>
						<span className='fcCyc'>
							{isFree
								? __('forever', 'stepped-content')
								: price ? cycleText : ''
							}
						</span>
					</div>

					{isFree
						? <div className='fcPlanCtaHave' aria-disabled='true'>
							{checkCircleIcon}
							{__('You Already Have It', 'stepped-content')}
						</div>
						: <Button
							className='fcPlanCta'
							{...checkoutLinkProps(product_id, plan.id, { licenses: 1, billing_cycle: cycle })}
						>
							{__('Get Pro →', 'stepped-content')}
						</Button>
					}
				</div>;
			})}
		</div>

		<div className='fcTableWrap'>
			<div className='fcTableHead'>
				<h2>{__('Feature breakdown', 'stepped-content')}</h2>

				<div className='fcSearchBox'>
					{searchIcon}
					<input
						type='text'
						placeholder={__('Filter features…', 'stepped-content')}
						value={query}
						onChange={e => setQuery(e.target.value)}
					/>
					{query && <button type='button' onClick={() => setQuery('')} aria-label={__('Clear filter', 'stepped-content')}>×</button>}
				</div>
			</div>

			<div className='fcTableScroll'>
				<table className='fcTable'>
					<thead>
						<tr>
							<th>{__('Feature', 'stepped-content')}</th>
							{visiblePlans.map(p => (
								<th key={p.id} className={p.name === 'free' ? 'isFreeCol' : 'isProCol'}>
									{p.name === 'free' ? __('Free', 'stepped-content') : (paidPlans.length > 1 && p.title) || __('Pro', 'stepped-content')}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{filteredFeatures.length === 0
							? <tr>
								<td colSpan={visiblePlans.length + 1} className='fcEmpty'>
									{__('No features match your search.', 'stepped-content')}
								</td>
							</tr>
							: filteredFeatures.map((feature, i) => {
								return <tr key={i}>
									<td>
										{/* Feature names come from api.bplugins.com: rendered as React elements, never as raw HTML */}
										<SafeHTML html={feature.title} />
									</td>
									{visiblePlans.map(plan => {
										const has = feature.plans?.includes(plan.id);
										return <td key={plan.id} className={plan.name === 'free' ? 'isFreeCol' : 'isProCol'}>
											<span className={`fcCell ${has ? 'isCheck' : 'isCross'}`} aria-label={has ? __('Included', 'stepped-content') : __('Not included', 'stepped-content')}>
												{has ? checkCircleIcon : closeIcon}
											</span>
										</td>;
									})}
								</tr>;
							})
						}
					</tbody>
				</table>
			</div>
		</div>

		{proPlan && <section className='fcCtaBanner'>
			<div>
				<h2>{ctaBanner.title}</h2>
				<p>{ctaBanner.description}</p>
			</div>

			<Button
				className='fcPlanCta'
				{...checkoutLinkProps(product_id, proPlan.id, { licenses: 1, billing_cycle: cycle })}
			>
				{ctaBanner.ctaLabel}
			</Button>
		</section>}
	</div>;
};
export default FeatureCompare;

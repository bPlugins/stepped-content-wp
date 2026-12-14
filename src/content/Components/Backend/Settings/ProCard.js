import { __ } from '@wordpress/i18n';

import Button from '../../../../../../bpl-tools/Components/Button/Button';
import '../../../../../../bpl-tools/ProControls/AdvertiseCard/style.scss';

// The free plugin's own Pro card: the same look as the bpl-tools AdvertiseCard, with plain wording and no premium branch
const ProCard = ({ planLink }) => <div className='bPlAdvertiseCard getPro'>
	<h4>{__('Stepped Content Pro', 'stepped-content')}</h4>
	<p>{__('Pro adds sidebar themes, a show/hide option for the navigation bar and custom button content.', 'stepped-content')}</p>

	<Button variant='primary' href={planLink} target='_blank' rel='noopener noreferrer'>
		{__('See Pro plans', 'stepped-content')}
	</Button>
</div>;
export default ProCard;

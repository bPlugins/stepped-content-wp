import { __ } from '@wordpress/i18n';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';

import { ColorsControl, Notice } from '../../../../../../bpl-tools/Components';

const Buttons = ({ attributes, setAttributes, updateObj }) => {
	const { buttons = {}, isDoneBtn, doneBtnLink } = attributes;
	const { back = { colors: { color: '#1a73e8', bg: '#fff' } }, next = { colors: { color: '#fff', bg: '#1a73e8' } }, done = { colors: { color: '#fff', bg: '#1e8e3e' } } } = buttons;

	return <PanelBody className='bPlPanelBody' title={__('Buttons', 'stepped-content')} initialOpen={false}>
		<ColorsControl className='bPlMT20' value={back.colors} onChange={val => updateObj('buttons', 'back', val, 'colors')} defaults={{ color: '#1a73e8', bg: '#fff' }} />


		<ColorsControl className='bPlMT30' value={next.colors} onChange={val => updateObj('buttons', 'next', val, 'colors')} defaults={{ color: '#1a73e8', bg: '#fff' }} />


		<ToggleControl className='bPlMT30' label={__('Show Done Button', 'stepped-content')} checked={isDoneBtn} onChange={val => setAttributes({ isDoneBtn: val })} />

		<TextControl className='bPlMT20' label={__('Done Button Link:', 'stepped-content')} value={doneBtnLink} onChange={val => setAttributes({ doneBtnLink: val })} />

		<ColorsControl className='bPlMT20' value={done.colors} onChange={val => updateObj('buttons', 'done', val, 'colors')} defaults={{ color: '#1a73e8', bg: '#fff' }} />

		<Notice status='premium' isIcon={true}>{__('Stepped Content Pro adds custom Back, Next and Done button content and a link target option.', 'stepped-content')}</Notice>
	</PanelBody>
}
export default Buttons;
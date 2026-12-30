import { registerBlockType } from '@wordpress/blocks';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	Disabled,
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import ServerSideRender from '@wordpress/server-side-render';

import metadata from './block.json';
import './style.scss';

function EmptyPlaceholder() {
	return <p>{ __( 'No questions in this topic.', 'soli-faq' ) }</p>;
}

function Edit( { attributes, setAttributes } ) {
	const topics = useSelect(
		( select ) =>
			select( 'core' ).getEntityRecords( 'taxonomy', 'soli_faq_topic', {
				per_page: -1,
				hide_empty: false,
				_fields: 'id,slug,name',
			} ),
		[]
	);

	const options = [
		{ value: '', label: __( 'All topics', 'soli-faq' ) },
		...( topics ?? [] ).map( ( term ) => ( {
			value: term.slug,
			label: term.name,
		} ) ),
	];

	return (
		<div { ...useBlockProps() }>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'soli-faq' ) }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Topic', 'soli-faq' ) }
						value={ attributes.topic }
						options={ options }
						onChange={ ( topic ) => setAttributes( { topic } ) }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Number of questions', 'soli-faq' ) }
						help={ __( '0 shows all questions.', 'soli-faq' ) }
						min={ 0 }
						max={ 50 }
						value={ attributes.limit }
						onChange={ ( limit ) =>
							setAttributes( { limit: limit ?? 0 } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Open the first question', 'soli-faq' ) }
						checked={ attributes.openFirst }
						onChange={ ( openFirst ) =>
							setAttributes( { openFirst } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<Disabled>
				<ServerSideRender
					block={ metadata.name }
					attributes={ attributes }
					skipBlockSupportAttributes
					EmptyResponsePlaceholder={ EmptyPlaceholder }
				/>
			</Disabled>
		</div>
	);
}

registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );

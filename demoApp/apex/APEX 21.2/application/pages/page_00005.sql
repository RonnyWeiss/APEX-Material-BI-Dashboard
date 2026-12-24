prompt --application/pages/page_00005
begin
--   Manifest
--     PAGE: 00005
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_page(
 p_id=>5
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'Video Tutorials'
,p_alias=>'TUTORIAL'
,p_step_title=>'Video Tutorials'
,p_autocomplete_on_off=>'OFF'
,p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(
'iframe {',
'    width: 100%;',
'    min-height: 480px;',
'}'))
,p_page_template_options=>'#DEFAULT#'
,p_last_updated_by=>'RONNYWEISS@OUTLOOK.COM'
,p_last_upd_yyyymmddhh24miss=>'20210426205728'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(22577330852046328805)
,p_plug_name=>'What''s possible with the Plug-in?'
,p_region_template_options=>'#DEFAULT#:t-Region--scrollBody'
,p_plug_template=>wwv_flow_api.id(64169228547449891882)
,p_plug_display_sequence=>10
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_source=>'<iframe src="https://www.youtube.com/embed/amzzRHLT5KY?list=PL9daxiSwWyTbIm8fTa0ypeC6dFfMgXALq" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(22577330965192328806)
,p_plug_name=>'How is the Plug-in working?'
,p_region_template_options=>'#DEFAULT#:t-Region--scrollBody'
,p_plug_template=>wwv_flow_api.id(64169228547449891882)
,p_plug_display_sequence=>20
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_new_grid_row=>false
,p_plug_source=>'<iframe src="https://www.youtube.com/embed/a08myXJX1aU?list=PL9daxiSwWyTbIm8fTa0ypeC6dFfMgXALq" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.component_end;
end;
/

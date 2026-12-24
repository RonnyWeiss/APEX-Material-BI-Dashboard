prompt --application/shared_components/user_interface/lovs/chart_examples
begin
--   Manifest
--     CHART_EXAMPLES
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_list_of_values(
 p_id=>wwv_flow_api.id(93309493363423808)
,p_lov_name=>'CHART_EXAMPLES'
,p_lov_query=>wwv_flow_string.join(wwv_flow_t_varchar2(
'select',
'    name,',
'    id',
'from',
'    table(pkg_dashboard_mgmt.get_chart_samples_ids)'))
,p_source_type=>'SQL'
,p_location=>'LOCAL'
,p_return_column_name=>'ID'
,p_display_column_name=>'NAME'
,p_default_sort_column_name=>'NAME'
,p_default_sort_direction=>'ASC'
);
wwv_flow_api.component_end;
end;
/

CREATE OR REPLACE package pkg_dashboard_mgmt as    
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 1: Execute Dashboard
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- used to get dashboard data for different modes
    function get_dashboard (
        p_in_dashboard_ident number,
        p_in_loading_mode    varchar2 := 'S',
        p_in_item_ident      number := null
    ) return blob;

    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 2: Edit Dashboard (Create, Edit or Delete Dashboards and Items)
    -------------------------------------------------------------------------------------------------------------------------------------------------

    procedure add_item (
        p_in_dashboard_ident   number,
        p_in_type_id           varchar2,
        p_in_item_title        varchar2,
        p_in_item_width        number,
        p_in_item_height       number,
        p_in_item_order_number number,
        p_in_attribute_01      varchar2 := null,
        p_in_attribute_02      varchar2 := null,
        p_in_attribute_03      varchar2 := null,
        p_in_attribute_04      varchar2 := null,
        p_in_attribute_05      varchar2 := null
    );

    procedure edit_item (
        p_in_item_ident        number,
        p_in_type_id           varchar2,
        p_in_item_title        varchar2,
        p_in_item_width        number,
        p_in_item_height       number,
        p_in_item_order_number number,
        p_in_attribute_01      varchar2 := null,
        p_in_attribute_02      varchar2 := null,
        p_in_attribute_03      varchar2 := null,
        p_in_attribute_04      varchar2 := null,
        p_in_attribute_05      varchar2 := null
    );

    procedure delete_item (
        p_in_item_ident number
    );

    procedure store_new_item_order (
        p_in_dashboard_ident number,
        p_in_items           varchar
    );

    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 3: Palette Helpers
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- returns a color from the APEX UT palette (--u-color-1..10) for the given row
    -- number (mod cycle) — as a var() reference so the theme stays in control of
    -- the hex values; consumers (calendar events, map points) resolve it in browser
    function get_palette_color (
        p_in_rownum number
    ) return varchar2;

end;

/


CREATE OR REPLACE package body pkg_dashboard_mgmt as
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 1: Execute Dashboard
    -------------------------------------------------------------------------------------------------------------------------------------------------
    
    -- used to get dashboard data for different modes
    function get_dashboard (
        p_in_dashboard_ident number,
        p_in_loading_mode    varchar2 := 'S',
        p_in_item_ident      number := null
    ) return blob as

        b_binary_json blob := empty_blob();
        b_comma       constant blob := utl_raw.cast_to_raw(',');
        i             pls_integer := 0;
    begin
        dbms_lob.createtemporary(
            lob_loc => b_binary_json,
            cache   => true,
            dur     => dbms_lob.call
        );

        for rec in (
            select
                items.*,
                count(*)
                over() as items_count
            from
                (
                    select
                            json_object(
                                -- required - ID of each item that is needed for async load and resort
                                'itemID' value tdi.item_ident, 
                                        -- required -  type of the item e.g. chart or calendar
                                        'itemType' value tdi.type_id,
                                        -- optional - title of the dashboard item
                                        'title' value tdi.item_title,
                                        -- optional - set background color of dashboard item
                                        'backColor' value null,
                                        -- optional - set additional classes for a dashboard item
                                        'itemClasses' value null, 
                                        -- optional - set color of dashboard item
                                        'color' value null,
                                        -- optional - set box-shadow of dashboard item
                                        'boxShadow' value null,
                                        -- optional - set a background color for the item title
                                        'titleBackColor' value null,
                                        -- optional - set a icon for the item title
                                        'titleIcon' value null, 
                                        -- optional - set a color for the item title
                                        'titleColor' value null,
                                        -- optional - set a color for the item title icon
                                        'titleIconColor' value null,
                                        -- optional - set a subtext line shown below the title
                                        'subText1' value null,
                                        -- optional - set a second subtext line shown below the subtext 1
                                        'subText2' value null,
                                        -- optional - set width of the item between 1 and 12
                                        'colSpan' value tdi.item_width,
                                        -- optional - set height of the item
                                        'height' value(tdi.item_height * 100),
                                        -- optional - size correction in px subtracted from the item height
                                        'sizeCorrection' value null,
                                        -- optional - set if the item is marked
                                        'isMarked' value null,
                                        -- optional - set if the item content may exceed the fixed height (no overflow clipping) [sqlbool (1,0)] - left commented out so the dashboard default applies
                                        'oversize' value 0,
                                        -- optional - set if the item has auto refresh (Only for async items)
                                        'refresh' value null,
                                        -- optional - set if the item is loaded async
                                        'isAsync' value
                                    case
                                        when tdi.type_id in('chart',
                                                            'calendar') then
                                            1
                                        else
                                            0
                                    end,
                                        -- optional - set an url for the options link
                                        'optionsLink' value apex_page.get_url(
                                    p_page   => 3,
                                    p_items  => 'P3_ITEM_IDENT',
                                    p_values => tdi.item_ident
                                ),
                                        -- optional - set icon for the options link
                                        'optionsLinkIcon' value 'fa-edit',
                                        -- optional - set background color for the options link
                                        'optionsLinkBackColor' value null,
                                        -- optional - set color for the options link
                                        'optionsLinkColor' value null,
                                        -- optional - set an url for the options link top
                                        'optionsLinkTop' value null,
                                        -- optional - set icon for the options link top
                                        'optionsLinkTopIcon' value 'fa-edit',
                                        -- optional - set background color for the options link top
                                        'optionsLinkTopBackColor' value null,
                                        -- optional - set color for the options link top
                                        'optionsLinkTopColor' value null,
                                        -- optional - when using sanitizer and want to exclude the item from sanitizing then set this 1
                                        'noSanitize' value null,
                                        -- optional - here is the item config loaded
                                        'itemConfig' value pkg_dashboard_item_data.get_item_config(
                                    p_in_in_item_ident => tdi.item_ident,
                                    p_in_type_id       => tdi.type_id,
                                    p_in_attribute_01  => tdi.attribute_01,
                                    p_in_attribute_02  => tdi.attribute_02,
                                    p_in_attribute_03  => tdi.attribute_03,
                                    p_in_attribute_04  => tdi.attribute_04,
                                    p_in_attribute_05  => tdi.attribute_05
                                )
                            format json,
                                        -- optional - here is the item data loaded
                                        'itemData' value pkg_dashboard_item_data.get_item_data(
                                    p_in_in_item_ident => tdi.item_ident,
                                    p_in_type_id       => tdi.type_id,
                                    p_in_loading_mode  => p_in_loading_mode,
                                    p_in_attribute_01  => tdi.attribute_01,
                                    p_in_attribute_02  => tdi.attribute_02,
                                    p_in_attribute_03  => tdi.attribute_03,
                                    p_in_attribute_04  => tdi.attribute_04,
                                    p_in_attribute_05  => tdi.attribute_05
                                )
                            format json returning blob)
                        as json_blob
                    from
                        t_dashboard_items tdi
                    where
                            tdi.dashboard_ident = p_in_dashboard_ident
                        and ( tdi.item_ident = p_in_item_ident
                              or p_in_item_ident is null )
                    order by
                        tdi.item_order_number
                ) items
        ) loop
            i := i + 1;
            dbms_lob.append(
                b_binary_json,
                rec.json_blob
            );
                -- exit when it's the last item and don't add a comma at the end
            if i = rec.items_count then
                exit;
            else
                dbms_lob.append(
                    b_binary_json,
                    b_comma
                );
            end if;

        end loop;

        return b_binary_json;
    end;

    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 2: Edit Dashboard (Create, Edit or Delete Dashboards and Items)
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- add a new dashboard item
    procedure add_item (
        p_in_dashboard_ident   number,
        p_in_type_id           varchar2,
        p_in_item_title        varchar2,
        p_in_item_width        number,
        p_in_item_height       number,
        p_in_item_order_number number,
        p_in_attribute_01      varchar2 := null,
        p_in_attribute_02      varchar2 := null,
        p_in_attribute_03      varchar2 := null,
        p_in_attribute_04      varchar2 := null,
        p_in_attribute_05      varchar2 := null
    ) as
    begin
        insert into t_dashboard_items (
            dashboard_ident,
            type_id,
            item_title,
            item_width,
            item_height,
            item_order_number,
            attribute_01,
            attribute_02,
            attribute_03,
            attribute_04,
            attribute_05
        ) values ( p_in_dashboard_ident,
                   p_in_type_id,
                   p_in_item_title,
                   p_in_item_width,
                   p_in_item_height,
                   p_in_item_order_number,
                   p_in_attribute_01,
                   p_in_attribute_02,
                   p_in_attribute_03,
                   p_in_attribute_04,
                   p_in_attribute_05 );

    end;

    -- edit a dashboard item

    procedure edit_item (
        p_in_item_ident        number,
        p_in_type_id           varchar2,
        p_in_item_title        varchar2,
        p_in_item_width        number,
        p_in_item_height       number,
        p_in_item_order_number number,
        p_in_attribute_01      varchar2 := null,
        p_in_attribute_02      varchar2 := null,
        p_in_attribute_03      varchar2 := null,
        p_in_attribute_04      varchar2 := null,
        p_in_attribute_05      varchar2 := null
    ) as
    begin
        update t_dashboard_items
        set
            type_id = p_in_type_id,
            item_title = p_in_item_title,
            item_width = p_in_item_width,
            item_height = p_in_item_height,
            item_order_number = p_in_item_order_number,
            attribute_01 = p_in_attribute_01,
            attribute_02 = p_in_attribute_02,
            attribute_03 = p_in_attribute_03,
            attribute_04 = p_in_attribute_04,
            attribute_05 = p_in_attribute_05
        where
            item_ident = p_in_item_ident;

    end;

    -- delete a dashboard item
    procedure delete_item (
        p_in_item_ident number
    ) as
    begin
        delete from t_dashboard_items
        where
            item_ident = p_in_item_ident;

    end;

    procedure store_new_item_order (
        p_in_dashboard_ident number,
        p_in_items           varchar
    ) as
    begin
        for rec in (
            select
                column_value as item_ident,
                rownum       as item_order_number
            from
                table ( apex_string.split(
                    p_in_items,
                    ':'
                ) )
        ) loop
            update t_dashboard_items
            set
                item_order_number = rec.item_order_number
            where
                    item_ident = rec.item_ident
                and dashboard_ident = p_in_dashboard_ident;

        end loop;
    end;

    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 3: Palette Helpers
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- cycles the APEX UT palette (--u-color-1..10) by row number — the same cycle
    -- the harness fixtures use client-side; rownum 1 -> color 1, 11 -> color 1
    -- again; null in -> null out (consumers fall back to their own defaults)
    function get_palette_color (
        p_in_rownum number
    ) return varchar2 as
    begin
        return 'var(--u-color-' || to_char(mod(p_in_rownum - 1, 10) + 1) || ')';
    end;

end;
/

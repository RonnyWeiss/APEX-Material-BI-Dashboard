create table t_dashboard_item_types (
    type_id        varchar2(100) not null enable,
    title          varchar2(200),
    description    varchar2(1000),
    icon           varchar2(50) not null enable,
    default_width  number not null enable,
    default_height number not null enable,
    constraint t_dashboard_item_types_pk primary key ( type_id )
        using index enable
);

create table t_dashboard_items (
    item_ident        number
        generated always as identity,
    dashboard_ident   number not null enable,
    item_title        varchar2(200),
    item_width        number not null enable,
    item_height       number not null enable,
    item_order_number number,
    type_id           varchar2(50) not null enable,
    attribute_01      varchar2(4000 char),
    attribute_02      varchar2(4000 char),
    attribute_03      varchar2(4000 char),
    attribute_04      varchar2(4000 char),
    attribute_05      varchar2(4000 char),
    attribute_01_c    clob,
    constraint t_dashboard_items_pk primary key ( item_ident )
        using index enable
);

alter table t_dashboard_items
    add constraint t_dashboard_items_con
        foreign key ( type_id )
            references t_dashboard_item_types ( type_id )
        enable;
# APEX Material BI Dashboard — Demo Application (APEX export)

This folder holds the **Oracle APEX application export** of the demo application for the
APEX Material BI Dashboard plug-in.

## About this export

- The application was **exported from Oracle APEX 21.2**.
- It was **split into individual files** (`application/pages/`, `application/shared_components/`, …)
  so that changes are easy to **diff and review** in version control.

## Import the app via the APEX UI

1. Zip `install.sql` together with the `application/` folder, keeping the folder structure intact.
2. Import that zip in your APEX workspace through the UI (**Import Application**).

## After the import

1. **Upgrade the compatibility mode** so the application matches your APEX version:
   open **Shared Components → Application → Definition** and set the compatibility mode.
2. *(Optional)* **Switch the theme** to the new **APEX 26.2 Iris** theme style for the latest
   Oracle-branded look.

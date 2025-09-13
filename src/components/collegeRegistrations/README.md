# College Registrations Components

This directory contains refactored components for the College Registrations page, broken down into smaller, reusable pieces.

## Component Structure

### Core Components

#### `RegistrationHeader.jsx`

- **Purpose**: Main header with navigation, title, and add participant button
- **Props**: `user`, `userRole`, `coordinators`, `onAddParticipant`
- **Features**: Responsive design, theme support, coordinator view indicator

#### `CoordinatorBanner.jsx`

- **Purpose**: Information banner shown only to coordinators/admins
- **Props**: `user`, `userRole`
- **Features**: Auto-hides for non-admin users

#### `StatisticsGrid.jsx`

- **Purpose**: Dashboard showing registration statistics
- **Props**: `stats`
- **Features**: Visual breakdown of solo vs team, gender distribution, academic levels

#### `StatisticsCard.jsx`

- **Purpose**: Individual statistic card component
- **Props**: `icon`, `title`, `value`, `subtitle`, `children`, `gradient`, `iconColor`
- **Features**: Reusable, customizable styling, hover effects

#### `FiltersSection.jsx`

- **Purpose**: Search and filter controls
- **Props**: All filter states and setters, `events`, `coordinators`, `currentUserId`, `userRole`
- **Features**: Search, event filter, gender filter, level filter, coordinator filter (admin only)

#### `TabNavigation.jsx`

- **Purpose**: Solo/Team tab switcher
- **Props**: `activeTab`, `setActiveTab`, `soloCount`, `teamCount`
- **Features**: Shows counts for each tab

### Table Components

#### `SoloRegistrationTable.jsx`

- **Purpose**: Container for solo registration table
- **Props**: `registrations`, `title`, `userRole`, `currentUserId`, `coordinators`, `onEdit`, `showCoordinatorColumn`, `showActionsColumn`
- **Features**: Conditional columns, team/solo switching

#### `SoloRegistrationRow.jsx`

- **Purpose**: Individual row in solo registration table
- **Props**: `registration`, `index`, `userRole`, `currentUserId`, `coordinators`, `onEdit`, `showCoordinatorColumn`, `showActionsColumn`
- **Features**: Color-coded events, edit actions, coordinator display

#### `TeamRegistrationTable.jsx`

- **Purpose**: Container for team registration table
- **Props**: `teams`, `title`, `userRole`, `currentUserId`, `coordinators`, `onEdit`, `showCoordinatorColumn`, `showActionsColumn`
- **Features**: Team grouping, member expansion

#### `TeamRegistrationRow.jsx`

- **Purpose**: Individual team with all members
- **Props**: `team`, `teamIndex`, `userRole`, `currentUserId`, `coordinators`, `onEdit`, `showCoordinatorColumn`, `showActionsColumn`
- **Features**: Team leader indicators, member hierarchy, color coding

### Utility Components

#### `LoadingSpinner.jsx`

- **Purpose**: Loading state component
- **Features**: Theme-aware, full-screen centered

#### `TabNavigation.jsx`

- **Purpose**: Solo/Team navigation tabs
- **Props**: `activeTab`, `setActiveTab`, `soloCount`, `teamCount`
- **Features**: Count display, theme support

## Usage

### Basic Import

```jsx
import RegistrationHeader from "./collegeRegistrations/RegistrationHeader";
```

### Bulk Import

```jsx
import {
  RegistrationHeader,
  StatisticsGrid,
  FiltersSection,
  SoloRegistrationTable,
  TeamRegistrationTable,
} from "./collegeRegistrations";
```

## Key Features

### Reusability

- Each component is self-contained
- Props-based configuration
- Consistent theming
- Modular design

### Coordinator System

- Separate views for own vs others' registrations
- Edit permissions only for own registrations
- Coordinator name display in "others" view
- Admin-only coordinator filters

### Data Flow

1. Main component fetches data
2. Filters data into own/others arrays
3. Passes filtered data to table components
4. Table components render rows with appropriate permissions

### Responsive Design

- Mobile-friendly layouts
- Collapsible sections
- Overflow handling for tables
- Touch-friendly buttons

## Adding New Features

To add new features:

1. **New Table Column**: Modify the Row components to add new `<td>` elements
2. **New Filter**: Add state to main component and pass to `FiltersSection`
3. **New Statistics**: Add to `StatisticsGrid` or create new `StatisticsCard`
4. **New Actions**: Add to Row components with proper permission checks

## Theme Support

All components support the theme context:

- Dark/light mode switching
- Consistent color schemes
- Hover effects
- Focus states

## Performance Considerations

- Minimal re-renders through proper prop passing
- Efficient filtering in main component
- Conditional rendering for large lists
- Lazy loading ready (can be added later)

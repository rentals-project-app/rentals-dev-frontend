const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'i18n', 'translations.js');
let content = fs.readFileSync(filePath, 'utf8');

const newEn = `
    // Owners
    PropertyOwners: 'Property Owners',
    OwnersSubtitle: 'Manage standard users assigned with the administrative OWNER role.',
    AddOwner: 'Add Owner',
    OwnerContact: 'Owner Contact',
    AddressCompany: 'Address / Company',
    PhoneEmail: 'Phone / Email',
    UnassignedNA: 'Unassigned (N/A)',
    SearchOwners: 'Search by name, email, or company details...',
    LoadingOwners: 'Loading owners...',
    NoOwnersFound: 'No owners found.',
    RemoveOwner: 'Remove Owner',
    ViewProfile: 'View Profile',
    EditOwner: 'Edit Owner',
    TaxIdCard: 'Tax ID / ID Card',
    BankingInfo: 'Banking / Payment Info',
    DeleteOwnerConfirm: 'Are you sure you want to remove this property owner? Ensure they are not assigned to any buildings first.',
    OwnerCreatedSuccess: 'Owner created successfully',
    OwnerUpdatedSuccess: 'Owner updated successfully',
`;

const newKh = `
    // Owners
    PropertyOwners: 'ម្ចាស់អចលនទ្រព្យ',
    OwnersSubtitle: 'គ្រប់គ្រងអ្នកប្រើប្រាស់ដែលមានតួនាទីជាម្ចាស់។',
    AddOwner: 'បន្ថែមម្ចាស់',
    OwnerContact: 'ព័ត៌មានទំនាក់ទំនងម្ចាស់',
    AddressCompany: 'អាសយដ្ឋាន / ក្រុមហ៊ុន',
    PhoneEmail: 'លេខទូរស័ព្ទ / អ៊ីមែល',
    UnassignedNA: 'មិនបានកំណត់ (N/A)',
    SearchOwners: 'ស្វែងរកតាមឈ្មោះ អ៊ីមែល ឬព័ត៌មានក្រុមហ៊ុន...',
    LoadingOwners: 'កំពុងផ្ទុកទិន្នន័យម្ចាស់...',
    NoOwnersFound: 'រកមិនឃើញម្ចាស់ទេ។',
    RemoveOwner: 'លុបម្ចាស់',
    ViewProfile: 'មើលប្រវត្តិរូប',
    EditOwner: 'កែប្រែម្ចាស់',
    TaxIdCard: 'លេខអត្តសញ្ញាណប័ណ្ណ / ពន្ធ',
    BankingInfo: 'ព័ត៌មានធនាគារ / ការទូទាត់',
    DeleteOwnerConfirm: 'តើអ្នកប្រាកដជាចង់លុបម្ចាស់អចលនទ្រព្យនេះមែនទេ? សូមប្រាកដថា ពួកគេមិនត្រូវបានចាត់តាំងឱ្យអគារណាមួយឡើយ។',
    OwnerCreatedSuccess: 'ម្ចាស់ត្រូវបានបង្កើតដោយជោគជ័យ',
    OwnerUpdatedSuccess: 'ម្ចាស់ត្រូវបានកែប្រែដោយជោគជ័យ',
`;

// Inject into english block
content = content.replace(/en:\s*\{/, `en: {${newEn}`);

// Inject into khmer block
content = content.replace(/kh:\s*\{/, `kh: {${newKh}`);

fs.writeFileSync(filePath, content);
console.log('Translations inserted successfully!');

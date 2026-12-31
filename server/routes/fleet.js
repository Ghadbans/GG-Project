const express = require('express');
const router = express.Router();
const fleetController = require('../Controller/fleetController');
const { requireCEOOrAdmin } = require('../Middleware/auth');

// Fleet Routes
router.get('/active-list', fleetController.getActiveFleets);
router.post('/auto-link-all', fleetController.autoLinkAllFleetMaintenance);
router.post('/', fleetController.createFleet);
router.get('/', fleetController.getAllFleets);
router.get('/:id', fleetController.getFleetById);
router.put('/:id', fleetController.updateFleet);
router.delete('/:id', requireCEOOrAdmin, fleetController.deleteFleet);
router.post('/deleteMultiple', requireCEOOrAdmin, fleetController.deleteMultipleFleets);

// Fleet Maintenance Linkage Routes
router.get('/:id/maintenance', fleetController.getFleetMaintenance);
router.get('/:id/maintenance-suggestions', fleetController.getFleetMaintenanceSuggestions);
router.post('/:id/auto-link-maintenance', fleetController.autoLinkMaintenanceForFleet);
router.post('/:id/link-maintenance', fleetController.linkMaintenanceToFleet);
router.delete('/:id/maintenance/:maintenanceId', fleetController.unlinkMaintenanceFromFleet);

// Document Routes
router.post('/:id/documents', fleetController.addDocument);
router.put('/:id/documents/:docId', fleetController.updateDocument);
router.delete('/:id/documents/:docId', fleetController.deleteDocument);

// Oil Change Routes
router.post('/:id/oilChanges', fleetController.addOilChange);
router.put('/:id/oilChanges/:oilId', fleetController.updateOilChange);
router.delete('/:id/oilChanges/:oilId', fleetController.deleteOilChange);

module.exports = router;

import express from 'express';
import {
  getWifiNetworks,
  createWifiNetwork,
  updateWifiNetwork,
  deleteWifiNetwork
} from '../controllers/wifi.controller';

const router = express.Router();

router.get('/', getWifiNetworks);
router.post('/', createWifiNetwork);
router.put('/:id', updateWifiNetwork);
router.delete('/:id', deleteWifiNetwork);

export default router;

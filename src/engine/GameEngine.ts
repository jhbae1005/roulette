import * as pl from 'planck-js';
import { stages } from '../data/maps';
import type { StageDef } from '../data/maps';
import type { MapEntity } from '../types/MapEntity.type';

export interface MarbleState {
  id: string;
  name: string;
  color: string;
  body: pl.Body;
}

export class GameEngine {
  public world: pl.World;
  private SCALE = 30; 
  public marbles: MarbleState[] = [];
  public entities: pl.Body[] = [];
  private currentStage: StageDef = stages[0];
  private MAX_VELOCITY = 25; 

  constructor() {
    this.world = new pl.World(pl.Vec2(0, 12));
    this.loadStage(this.currentStage);
  }

  public loadStage(stage: StageDef) {
    this.currentStage = stage;
    this.entities.forEach(body => this.world.destroyBody(body));
    this.entities = [];
    if (!stage.entities) return;
    stage.entities.forEach((entity) => {
      try { this.createEntity(entity); } catch (e) { console.error(e); }
    });
  }

  private createEntity(entity: MapEntity) {
    const isStatic = entity.type === 'static';
    const body = isStatic ? this.world.createBody() : this.world.createKinematicBody();
    body.setPosition(pl.Vec2(entity.position.x, entity.position.y));

    if (entity.shape.type === 'polyline') {
      const points = entity.shape.points.map(p => pl.Vec2(p[0], p[1]));
      body.createFixture(new pl.ChainShape(points, false), { friction: 0.3, restitution: 0.2 });
    } else if (entity.shape.type === 'box') {
      body.createFixture(new pl.BoxShape(entity.shape.width / 2, entity.shape.height / 2), {
        friction: 0.1, restitution: entity.props.restitution
      });
      body.setAngle(entity.shape.rotation);
    } else if (entity.shape.type === 'circle') {
      body.createFixture(new pl.CircleShape(entity.shape.radius), {
        friction: 0.1, restitution: entity.props.restitution
      });
    }

    if (!isStatic && entity.props.angularVelocity) {
      body.setAngularVelocity(entity.props.angularVelocity);
    }
    this.entities.push(body);
  }

  public clearMarbles() {
    this.marbles.forEach(m => this.world.destroyBody(m.body));
    this.marbles = [];
  }

  public spawnMarble(name: string, color: string, pixelX: number, pixelY: number) {
    const body = this.world.createDynamicBody(pl.Vec2(pixelX / this.SCALE, pixelY / this.SCALE));
    body.createFixture(new pl.CircleShape(0.25), {
      density: 1.0, restitution: 0.5, friction: 0.1
    });
    body.setLinearDamping(0.3);
    body.setAngularDamping(0.3);

    this.marbles.push({
      id: Math.random().toString(36).substr(2, 9),
      name,
      color,
      body
    });
  }

  public update() {
    this.world.step(1 / 60);

    this.marbles.forEach(m => {
      const velocity = m.body.getLinearVelocity();
      const speed = velocity.length();
      if (speed > this.MAX_VELOCITY) {
        velocity.normalize();
        velocity.mul(this.MAX_VELOCITY);
        m.body.setLinearVelocity(velocity);
      }
    });
  }

  public getWinner(): MarbleState | null {
    for (const marble of this.marbles) {
      if (marble.body.getPosition().y >= this.currentStage.goalY) {
        return marble;
      }
    }
    return null;
  }

  public reset() {
    this.clearMarbles();
  }

  public getMarblesData() {
    return this.marbles.map(m => {
      const pos = m.body.getPosition();
      return {
        id: m.id,
        name: m.name,
        color: m.color,
        x: pos.x * this.SCALE,
        y: pos.y * this.SCALE,
        angle: m.body.getAngle()
      };
    });
  }
}

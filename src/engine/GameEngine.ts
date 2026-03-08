import * as pl from 'planck-js';
import { stages } from '../data/maps';
import type { StageDef } from '../data/maps';
import type { MapEntity } from '../types/MapEntity.type';

export class GameEngine {
  public world: pl.World;
  private SCALE = 30; 
  public marbleBody: pl.Body | null = null;
  public entities: pl.Body[] = [];
  private currentStage: StageDef = stages[0];
  
  // 최대 속도 제한 (너무 빠르면 벽을 뚫거나 통제가 안 됨)
  private MAX_VELOCITY = 25; 

  constructor() {
    this.world = new pl.World(pl.Vec2(0, 12)); // 중력은 약간 높여서 묵직하게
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

  public spawnMarble(pixelX: number, pixelY: number) {
    if (this.marbleBody) this.world.destroyBody(this.marbleBody);

    this.marbleBody = this.world.createDynamicBody(pl.Vec2(pixelX / this.SCALE, pixelY / this.SCALE));
    this.marbleBody.createFixture(new pl.CircleShape(0.25), {
      density: 1.0, restitution: 0.5, friction: 0.1
    });

    // 공기 저항 상향 (속도 급상승 방지)
    this.marbleBody.setLinearDamping(0.3);
    this.marbleBody.setAngularDamping(0.3);
  }

  public update() {
    this.world.step(1 / 60);

    // [속도 제한 로직 추가]
    if (this.marbleBody) {
      const velocity = this.marbleBody.getLinearVelocity();
      const speed = velocity.length();
      if (speed > this.MAX_VELOCITY) {
        velocity.normalize();
        velocity.mul(this.MAX_VELOCITY);
        this.marbleBody.setLinearVelocity(velocity);
      }
    }
  }

  public isGoalReached(): boolean {
    if (!this.marbleBody) return false;
    return this.marbleBody.getPosition().y >= this.currentStage.goalY;
  }

  public reset() {
    if (this.marbleBody) {
      this.world.destroyBody(this.marbleBody);
      this.marbleBody = null;
    }
    this.loadStage(this.currentStage);
  }

  public getMarblePos() {
    if (!this.marbleBody) return null;
    const pos = this.marbleBody.getPosition();
    return { x: pos.x * this.SCALE, y: pos.y * this.SCALE, angle: this.marbleBody.getAngle() };
  }
}
